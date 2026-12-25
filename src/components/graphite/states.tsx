import { useState, useEffect, type ReactNode } from "react";
import { navigate } from "@/components/graphite/navigation";
import { usePathname, useSearchParams } from "next/navigation";
import { Plus, ArrowRight, PenLine } from "lucide-react";
import { Field } from "./grain";
import { EMPTY, OUT, WAIT } from "./outlines";
import { pages } from "./routes";
import { Paper, useDesk } from "./controls";
export function State({
  empty = false,
  children,
  action,
  loading = false,
  error = "",
  retry,
}: {
  empty?: boolean;
  children?: ReactNode;
  action?: () => void;
  loading?: boolean;
  error?: string;
  retry?: () => void;
}) {
  const path = usePathname(),
    page = pages.find((p) => p.path === path)!,
    params = useSearchParams(),
    { tab } = useDesk(),
    [hot, heat] = useState(false),
    [ok, connected] = useState(false),
    [wait, show] = useState(false);
  const detail = EMPTY[page.key]?.[page.tabs[tab] || ""],
    texts = WAIT[page.key],
    outline = OUT[detail?.[0] || "rows"];
  const kind = error
    ? "error"
    : loading
      ? "loading"
      : params.get("state") || (empty ? "empty" : "");
  useEffect(() => {
    if (!loading) return;
    const timeout = setTimeout(() => show(true), 300);
    return () => clearTimeout(timeout);
  }, [loading]);
  function back() {
    const q = new URLSearchParams(params);
    q.delete("state");
    window.history.replaceState(null, "", path + "?" + q);
  }
  if (loading && !wait) return null;
  if (
    !kind ||
    !["error", "loading", "empty"].includes(kind) ||
    (kind === "empty" && !detail)
  )
    return children;
  return (
    <section
      className={"cov0 " + kind}
      aria-busy={kind === "loading"}
      role={kind === "error" ? "alert" : undefined}
    >
      <Field
        n={kind === "error" ? 2600 : 5200}
        part={30}
        origin
        amplitude={0.5}
        fixed={
          kind === "error" || (outline !== OUT.line && outline !== OUT.orb)
        }
        sweep={kind === "loading"}
        k={5}
        generate={(i, u, v, c, w, h, t, o) => {
          if (kind === "error") {
            const m = Math.min(760, w - 80),
              tr = ok ? 0 : Math.max(0, 1 - Math.abs(u - 0.5) / 0.13);
            o.x = (w - m) / 2 + u * m + (ok ? 0 : Math.sign(u - 0.5) * 24 * tr);
            o.y = h * 0.36 + (v - 0.5) * (2.6 + 80 * tr * tr);
            o.b = 0.9 - tr * 0.55;
            return;
          }
          [o.x, o.y] = outline(i, u, v, w, h, t);
          if (kind === "loading") {
            o.b = 0.16;
            return;
          }
          const near = Math.min(
            1,
            Math.max(
              0,
              (Math.hypot((o.x - w / 2) / 1.7, o.y - h * 0.78) - 90) / 90,
            ),
          );
          o.b = (hot ? 0.75 : 0.34) * (0.5 + 0.5 * c) * near;
        }}
      />
      <div className="cvb">
        {kind === "loading" ? (
          <p role="status">{texts[0]}</p>
        ) : kind === "error" ? (
          <>
            <h2 className="a-t">{ok ? "Connected again" : texts[1]}</h2>
            <p>{error || texts[2]}</p>
            <div className="a-f">
              <Paper
                disabled={ok}
                onClick={() => {
                  if (retry) return retry();
                  connected(true);
                  setTimeout(back, 1200);
                }}
              >
                Try again
              </Paper>
              {!error && (
                <button
                  className="gb"
                  onClick={() =>
                    page.key === "graph" ? navigate("/knowledge") : back()
                  }
                >
                  {texts[3]}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <h2 className="a-t">{detail[1]}</h2>
            <p>{detail[2]}</p>
            <div
              onMouseEnter={() => heat(true)}
              onMouseLeave={() => heat(false)}
              onFocus={() => heat(true)}
              onBlur={() => heat(false)}
            >
              <Paper
                onClick={() => {
                  back();
                  action?.();
                }}
              >
                {detail[4] === "arrow" ? (
                  <ArrowRight />
                ) : detail[4] === "pen" ? (
                  <PenLine />
                ) : (
                  <Plus />
                )}
                {detail[3]}
              </Paper>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
