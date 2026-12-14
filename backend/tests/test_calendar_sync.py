import pytest

from backend.boards import boards
from backend.calendar_sync import stage_time
from backend.models import Task, Workspace
from backend.vault import Files, Report
from backend.vault_tasks import documents


def test_single_task_sync_and_concurrent_edit(tmp_path):
    root = tmp_path / "Daily/Goals/Kanban"
    root.mkdir(parents=True)
    path = root / "Work.md"
    raw = "## Next\r\n- [ ] 9:00 - 10:00 Plan 📅 2026-12-20 #work ⏳ 2026-12-12 ^plan\r\n- [ ] Other\r\n"
    path.write_bytes(raw.encode())
    data = Workspace()
    state = {}
    assert boards(Files(tmp_path), data, state).pulled == 2
    task = data.tasks[0]
    task.scheduled = "2026-12-13"
    task.timePrefix = "11:15 - 12:45 "
    files = Files(tmp_path, tmp_path / ".history")
    stage_time(files, state, task, data.settings.tz)
    files.commit()
    expected = raw.replace("9:00 - 10:00", "11:15 - 12:45").replace("12-12", "12-13")
    assert path.read_bytes() == expected.encode()
    assert boards(Files(tmp_path), data, state).unchanged == 2
    path.write_bytes(expected.replace("Plan", "Changed").encode())
    with pytest.raises(ValueError):
        stage_time(Files(tmp_path), state, task, data.settings.tz)
    assert b"Changed" in path.read_bytes()


def test_new_task_and_document(tmp_path):
    board = tmp_path / "Daily/Goals/Kanban/Other.md"
    board.parent.mkdir(parents=True)
    board.write_text("## Next\n")
    task = Task(title="23:10 - 00:20 Read", scheduled="2026-12-13", status="Scheduled")
    data = Workspace(tasks=[task])
    state = {}

    def save(t):
        files = Files(tmp_path, tmp_path / ".history")
        stage_time(files, state, t, data.settings.tz)
        files.commit()

    save(task)
    assert boards(Files(tmp_path), data, state).unchanged == 1
    assert task.column == "Next" and task.category == "Other"
    path = tmp_path / "Checklist.md"
    path.write_text("  * [ ] Walk ^go\n")
    documents(Files(tmp_path), data, state, Report())
    t = data.tasks[-1]
    t.scheduled = "2026-12-14"
    t.timePrefix = "08:00 - 08:30 "
    save(t)
    assert (
        path.read_text(encoding="utf-8")
        == "  * [ ] 08:00 - 08:30 Walk ⏳ 2026-12-14 ^go\n"
    )
    report = Report()
    documents(Files(tmp_path), data, state, report)
    assert report.unchanged == 1 and not report.conflicts
