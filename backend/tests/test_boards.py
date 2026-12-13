import pytest

from backend.boards import boards
from backend.models import Task, Workspace
from backend.vault import Files


def test_roundtrip(tmp_path):
    root = tmp_path / "Daily/Goals/Kanban"
    root.mkdir(parents=True)
    path = root / "Other.md"
    content = "## Next\r\n- [ ] Call #home ⏳ 2026-04-02 📅 2026-04-03 ^keep\r\n## Archive\r\n- [x] Read\r\n- [x] Read\r\n%% kanban:settings\r\n"
    path.write_bytes(content.encode())
    state = {}
    data = Workspace()

    def run():
        files = Files(tmp_path, tmp_path / "history")
        result = boards(files, data, state)
        files.commit()
        assert not result.conflicts
        return result

    assert run().pulled == 3
    assert content.encode() == path.read_bytes()
    assert data.tasks[1].done == "undated"
    assert run().unchanged == 3
    t = data.tasks[0]
    assert t.scheduled == "2026-04-02" and t.deadline == "2026-04-03"
    t.title = "Phone #home"
    assert run().pushed == 1
    assert run().unchanged == 3
    t.done = "2026-04-03T01:00:00Z"
    t.status = "Completed"
    data.tasks.append(Task(title="Extra"))
    assert run().pushed == 2
    assert "✅ 2026-04-02 ^keep" in path.read_text(encoding="utf-8")
    assert run().unchanged == 4
    path.write_bytes(path.read_bytes().replace(b"Phone", b"Reply"))
    assert run().pulled == 1
    assert data.tasks[0].title == "Reply #home"
    data.tasks[0].title = "Database"
    path.write_bytes(path.read_bytes().replace(b"Reply", b"Disk"))
    files = Files(tmp_path)
    assert len(boards(files, data, state).conflicts) == 1
    assert not files.pending


def test_concurrent_edit(tmp_path):
    path = tmp_path / "existing.md"
    path.write_text("v1")
    files = Files(tmp_path, tmp_path / "history")
    files.read(path)
    files.stage(path, "app")
    path.write_text("user")
    with pytest.raises(ValueError):
        files.commit()
    assert path.read_text(encoding="utf-8") == "user"


def test_interrupted_export_and_scheduled_inbox(tmp_path):
    root = tmp_path / "Daily/Goals/Kanban"
    root.mkdir(parents=True)
    path = root / "Other.md"
    path.write_text("## Inbox\n")
    task = Task(title="A", scheduled="2026-01-02")
    data = Workspace(tasks=[task])
    files = Files(tmp_path)
    files.backup = tmp_path / "history"
    assert boards(files, data, {}).pushed == 1
    files.commit()
    state = {}
    assert boards(Files(tmp_path), data, state).unchanged == 1
    assert boards(Files(tmp_path), data, state).unchanged == 1
    assert len(data.tasks) == 1 and data.tasks[0].status == "Inbox"
