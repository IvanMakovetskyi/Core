from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import calendar_sync, db, vault
from .models import Model, Workspace


@asynccontextmanager
async def lifespan(app):
    await run_in_threadpool(db.initialize)
    yield
    db.engine().dispose()


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
origins = ["http://localhost:3000", "http://127.0.0.1:3000", "app://obsidian.md"]


@app.middleware("http")
async def local_only(request: Request, call_next):
    # Browser clients must preflight. Native Obsidian requestUrl can omit Origin.
    if request.headers.get("x-orbit") != "1" or request.headers.get("origin") not in [
        None,
        *origins,
    ]:
        return Response(status_code=403)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "PUT", "POST"],
    allow_headers=["X-Orbit", "Content-Type"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse(
        {"detail": "Invalid workspace", "fields": [e["loc"] for e in exc.errors()[:5]]},
        status_code=422,
    )


class Snapshot(Model):
    revision: int
    data: Workspace


@app.get("/workspace")
def load(after: int = 0):
    with db.engine().connect() as conn:
        if (
            after
            and conn.scalar(
                select(db.workspace.c.revision).where(db.workspace.c.id == 1)
            )
            == after
        ):
            return Response(status_code=204)
        revision, data = db.read(conn)
        return Snapshot(revision=revision, data=data)


class Edit(Snapshot):
    syncTask: str | None = None


@app.put("/workspace")
def save(body: Edit):
    with db.engine().begin() as conn:
        revision = db.write(conn, body.revision, body.data)
        if revision is None:
            raise HTTPException(409, "Workspace changed. Reload before editing.")
        if body.syncTask:
            task = next((t for t in body.data.tasks if t.id == body.syncTask), None)
            if task is None:
                raise HTTPException(422, "Unknown task")
            sync = calendar_sync.push_time(conn, task, body.data.settings.tz)
            return {"revision": revision, "sync": sync}
        return {"revision": revision}


@app.get("/telegram")
def telegram_status():
    config = db.Config()
    with db.engine().connect() as conn:
        return {
            "configured": bool(config.telegram_bot_token and config.admin_telegram_id),
            "delivery": db.state(conn, "delivery").get("enabled", False),
            "lastPoll": db.state(conn, "telegram").get("lastPoll"),
        }


class Delivery(Model):
    enabled: bool


@app.put("/telegram")
def configure_delivery(body: Delivery):
    with db.engine().begin() as conn:
        db.remember(conn, "delivery", body.model_dump())
    return body


@app.get("/sync")
def sync_status():
    root = db.Config().orbit_vault
    with db.engine().connect() as conn:
        return {
            "name": root.name,
            "available": root.is_dir(),
            "runs": {
                key: {
                    k: v
                    for k, v in db.state(conn, key).items()
                    if k in ("lastSync", "report")
                }
                for key in ["tasks", "notes", "habits"]
            },
        }


@app.post("/sync/{kind}")
def synchronize(kind: Literal["tasks", "notes", "habits"]):
    try:
        return vault.run(kind)
    except (OSError, ValueError) as exc:
        raise HTTPException(422, "Check vault location, files and permissions") from exc
