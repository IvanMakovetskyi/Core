from backend.diary import diary
from backend.models import Workspace
from backend.vault import Files


def test_missing_false_and_decimal(tmp_path):
    root = tmp_path / "Daily/Diary/06 June"
    root.mkdir(parents=True)
    path = root / "06-15-2026.md"
    path.write_text(
        "---\nWalking: false\nDesire: true\nSilence:\nsleep-hours: 5,5\nwake-up: 12:30\nSelf-Perception: 0\n---\nprivate text"
    )
    files = Files(tmp_path)
    data = Workspace()
    assert diary(files, data, {}).pulled == 1
    assert diary(files, data, {}).unchanged == 1
    day = data.habits[0]
    assert day.walking is False and day.desire is True and day.silence is None
    assert day.sleep == 5.5 and day.wake == "12:30" and day.perception == 0
    assert day.id == "2026-06-15" and "private text" not in data.model_dump_json()
    assert not files.pending
