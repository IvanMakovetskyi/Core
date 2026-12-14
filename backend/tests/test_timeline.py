from backend.boards import project
from backend.models import Task, Workspace
from backend.vault import Files, Report
from backend.vault_tasks import documents


def test_midnight_interval_and_prefix():
    title = "23:20 - 00:20 Study"
    task = Task(title=title, scheduled="2026-10-10")
    data = Workspace(tasks=[task])
    assert task.title == "Study" and task.estimate == 60
    assert task.startsAt == "2026-10-11T06:20:00.000Z"
    assert task.endsAt == "2026-10-11T07:20:00.000Z"
    assert project(task, data.settings.tz)["title"] == title
    task.title = "New"
    assert project(task, "UTC")["title"] == "23:20 - 00:20 New"


def test_start_without_end_uses_estimate():
    task = Task(title="23:50 Read", scheduled="2026-12-13", estimate=25)
    Workspace(tasks=[task], settings={"tz": "UTC"})
    assert task.endsAt == "2026-12-14T00:15:00.000Z"
    assert project(task, "UTC")["title"] == "23:50 Read"


def test_regular_markdown(tmp_path):
    folder = tmp_path / "Projects/Build"
    folder.mkdir(parents=True)
    p = folder / "Checklist.md"
    p.write_text("Header\n- [ ] Try\n- [ ] Try\n")
    templates = tmp_path / "Tamplates"
    templates.mkdir()
    (templates / "Test.md").write_text("- [ ] Placeholder")
    data = Workspace()
    state = {}

    def sync():
        files = Files(tmp_path, tmp_path / ".history")
        report = Report()
        documents(files, data, state, report)
        files.commit()
        return report

    assert sync().pulled == 2
    assert sync().unchanged == 2
    assert data.tasks[0].category == "Build"
    data.tasks[1].title = "Change"
    assert sync().pushed == 1
    assert p.read_text() == "Header\n- [ ] Try\n- [ ] Change\n"
    p.write_text("Header\n- [ ] Try\n- [x] Change\n")
    assert sync().pulled == 1 and data.tasks[1].done == "undated"
