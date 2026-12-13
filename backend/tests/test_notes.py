from backend.models import Note, Workspace
from backend.notes import notes
from backend.vault import Files


def test_markdown(tmp_path):
    data = Workspace()
    state = {}

    def run():
        files = Files(tmp_path, tmp_path / "history")
        report = notes(files, data, state)
        files.commit()
        return report

    assert run().pulled == 0
    path = tmp_path / "Notes/A.md"
    prefix = b"---\r\na: 1 # retained\r\n---\r\n"
    path.write_bytes(prefix + b"one")
    assert run().pulled == 1
    item = data.notes[0]
    assert item.title == "A" and item.body == "one"
    item.body = "two"
    data.notes.append(Note(title="../A", body="content"))
    assert run().pushed == 2
    assert path.read_bytes() == prefix + b"two"
    assert not (tmp_path / "A.md").exists()
    assert run().unchanged == 2
    path.write_bytes(prefix + b"new")
    assert run().pulled == 1 and item.body == "new"
    item.title = "Rename"
    assert run().pushed == 1
    assert run().unchanged == 2
    item.body = "database edit"
    path.write_bytes(prefix + b"conflicting edit")
    assert len(run().conflicts) == 1
    assert path.read_bytes() == prefix + b"conflicting edit"


def test_identical_first_contact(tmp_path):
    data = Workspace(notes=[Note(title="One", body="Two")])
    state = {}
    files = Files(tmp_path)
    assert notes(files, data, state).pushed == 1
    files.commit()
    files = Files(tmp_path)
    assert notes(files, data, {}).unchanged == 1
    assert not files.pending and len(data.notes) == 1
