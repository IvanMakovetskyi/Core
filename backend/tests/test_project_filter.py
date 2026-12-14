from backend.boards import boards
from backend.models import Workspace
from backend.project_filter import exclude_projects
from backend.vault import Files
from backend.vault_tasks import documents


def test_project_exclusion_preserves_files_and_similar_names(tmp_path):
    root = tmp_path / "Daily/Goals/Kanban"
    root.mkdir(parents=True)
    (root / "Work.md").write_text(
        "- [ ] [[Projects/App/Home|Paused]]\n- [ ] Continue\n"
    )
    for name in ("App", "Application"):
        folder = tmp_path / "Projects" / name
        folder.mkdir(parents=True)
        (folder / "One.md").write_text("- [ ] Item\n")
    state = {}
    data = Workspace()
    for count in (4, 2, 2):
        files = Files(tmp_path)
        report = boards(files, data, state)
        documents(files, data, state, report)
        assert len(data.tasks) == count
        assert not report.conflicts and not files.pending
        if count == 4:
            assert len(exclude_projects(data, state, ["App"])) == 2
    assert sorted(t.category for t in data.tasks) == ["Application", "Work"]
