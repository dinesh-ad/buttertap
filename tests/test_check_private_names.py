""".github/scripts/check-private-names.py, run as the hooks run it, in throwaway repositories.

The names here are made up; the maintainer's list is never read (conftest.py points the check at a
made-up one). Every result is also checked for the rule that the check never prints a name.
"""

import subprocess
from collections.abc import Callable
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
CHECK = ROOT / ".github" / "scripts" / "check-private-names.py"
NAMES = ("zorbin-quell", "Varnak")
type Run = Callable[..., subprocess.CompletedProcess[str]]


@pytest.fixture
def repo(throwaway: Path, run: Run) -> Path:
    (throwaway / "private-names.txt").write_text("\n".join(NAMES) + "\n\n", encoding="utf-8")
    assert run("git", "init", "-q", "-b", "main", "repo").returncode == 0
    return throwaway / "repo"


def commit(run: Run, repo: Path, files: dict[str, str | None], message: str = "Change") -> None:
    for path, text in files.items():
        if text is None:
            assert run("git", "rm", "-q", path, cwd=repo).returncode == 0
        else:
            (repo / path).write_text(text, encoding="utf-8")
            assert run("git", "add", path, cwd=repo).returncode == 0
    assert run("git", "commit", "-q", "-m", message, cwd=repo).returncode == 0


def check(run: Run, repo: Path, *args: str | Path) -> tuple[int, str]:
    result = run(CHECK, *args, cwd=repo)
    output = (result.stdout + result.stderr).casefold()
    words = {word.casefold() for name in NAMES for word in name.split("-")}
    assert not {word for word in words if word in output}, "the check printed a name"
    return result.returncode, output


def staged(run: Run, repo: Path, text: str, path: str = "notes.md") -> tuple[int, str]:
    (repo / path).write_text("first line\n" + text + "\n", encoding="utf-8")
    assert run("git", "add", path, cwd=repo).returncode == 0
    return check(run, repo, "files")


def test_a_missing_list_fails_closed(repo: Path, run: Run) -> None:
    (repo.parent / "private-names.txt").unlink()
    code, output = check(run, repo, "files")
    assert (code, "cannot be read" in output) == (1, True)


def test_a_list_without_a_name_fails_closed(repo: Path, run: Run) -> None:
    (repo.parent / "private-names.txt").write_text("\n  \n - \n")
    code, output = check(run, repo, "files")
    assert (code, "holds no name" in output) == (1, True)


@pytest.mark.parametrize(
    "text",
    ["zorbin quell", "ZORBIN-QUELL", "Zorbin_Quell", "Zorbin \t Quell", "(varnak).", "x/varnak/y"],
)
def test_a_name_in_any_case_and_separator_is_refused(repo: Path, run: Run, text: str) -> None:
    code, output = staged(run, repo, text)
    assert (code, "notes.md:2: a private name" in output) == (1, True)


@pytest.mark.parametrize("text", ["Zorbinquell", "varnaks", "zorbin.quell", "avarnak"])
def test_a_longer_word_or_another_separator_is_not_a_name(repo: Path, run: Run, text: str) -> None:
    assert staged(run, repo, text)[0] == 0


def test_a_name_in_a_path_is_refused_and_masked(repo: Path, run: Run) -> None:
    code, output = staged(run, repo, "clean", path="about-zorbin-quell.md")
    assert (code, "about-<name>.md: the path holds a private name" in output) == (1, True)


def test_the_staged_content_is_checked_not_the_working_tree(repo: Path, run: Run) -> None:
    assert staged(run, repo, "clean")[0] == 0
    (repo / "notes.md").write_text("Varnak\n")
    assert check(run, repo, "files")[0] == 0
    assert run("git", "add", "notes.md", cwd=repo).returncode == 0
    (repo / "notes.md").write_text("clean\n")
    assert check(run, repo, "files")[0] == 1


def test_a_commit_message_with_a_name_is_refused(repo: Path, run: Run) -> None:
    message = repo.parent / "message.txt"
    message.write_text("Add the page\n\nAs in Zorbin Quell.\n")
    code, output = check(run, repo, "message", message)
    assert (code, "commit message line 3: a private name" in output) == (1, True)
    message.write_text("Add the page\n")
    assert check(run, repo, "message", message)[0] == 0


def test_history_finds_a_removed_file_an_old_message_and_an_old_path(repo: Path, run: Run) -> None:
    commit(run, repo, {"a.md": "clean\n"})
    assert check(run, repo, "history")[0] == 0
    commit(run, repo, {"b.md": "varnak\n"}, message="Add b")
    commit(run, repo, {"b.md": None}, message="Remove b")
    commit(run, repo, {"varnak.md": "clean\n"}, message="Notes on zorbin quell")
    code, output = check(run, repo, "history")
    assert code == 1
    assert "b.md:1 (in history): a private name" in output
    assert "message line 1: a private name" in output
    assert "<name>.md (in history): the path holds a private name" in output


def test_history_covers_a_branch_that_is_not_checked_out(repo: Path, run: Run) -> None:
    commit(run, repo, {"a.md": "clean\n"})
    assert run("git", "switch", "-q", "-c", "other", cwd=repo).returncode == 0
    commit(run, repo, {"b.md": "varnak\n"})
    assert run("git", "switch", "-q", "main", cwd=repo).returncode == 0
    assert check(run, repo, "history")[0] == 1


def test_an_empty_repository_has_no_history_to_check(repo: Path, run: Run) -> None:
    assert check(run, repo, "history")[0] == 0


def test_the_hooks_run_at_commit_message_and_push_but_not_in_ci() -> None:
    config = (ROOT / ".pre-commit-config.yaml").read_text()
    for mode, stage in (
        ("files", "pre-commit"),
        ("message", "commit-msg"),
        ("history", "pre-push"),
    ):
        block = config.split(f"check-private-names.py {mode}\n", 1)[1].split("\n      - ", 1)[0]
        assert f"stages: [{stage}]" in block, f"the {mode} hook does not run at {stage} only"
