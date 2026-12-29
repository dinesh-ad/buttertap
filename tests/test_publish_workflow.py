"""The publishing workflow keeps its safety properties: its triggers, its permissions and its pins.

There is no YAML library here, so publish.yml is read as text, as the gate test reads ci.yml.
"""

import re
from pathlib import Path

WORKFLOWS = Path(__file__).resolve().parents[1] / ".github" / "workflows"
TEXT = (WORKFLOWS / "publish.yml").read_text(encoding="utf-8")
HEAD, BODY = TEXT.split("\njobs:\n", 1)
# Each job's name and the text of its block, up to the next job.
JOBS = dict(re.findall(r"^  ([a-z]+):\n((?:(?!  [a-z]).*\n)+)", BODY, flags=re.MULTILINE))


def permissions(job: str) -> set[str]:
    found = re.search(r"\n    permissions:\n((?:      .*\n)+)", JOBS[job])
    assert found is not None, job
    return {line.split("#")[0].strip() for line in found[1].splitlines()}


def test_the_workflow_is_read_whole() -> None:
    assert list(JOBS) == ["build", "attest", "deploy"]
    assert sum(len(f"  {name}:\n{block}") for name, block in JOBS.items()) == len(BODY)


def test_only_a_push_to_main_or_a_maintainer_starts_it() -> None:
    triggers = HEAD.split("\non:\n", 1)[1].split("\n\n", 1)[0]
    assert triggers == "  push:\n    branches: [main]\n  workflow_dispatch:"
    for name, block in JOBS.items():
        assert "    if: github.ref == 'refs/heads/main'\n" in block, f"{name} runs elsewhere"


def test_each_job_holds_only_the_permissions_it_needs() -> None:
    assert "\npermissions: {}\n" in HEAD
    assert {job: permissions(job) for job in JOBS} == {
        "build": {"contents: read"},
        "attest": {"contents: read", "id-token: write", "attestations: write"},
        "deploy": {"pages: write", "id-token: write"},
    }


def test_no_job_uses_a_secret() -> None:
    assert "secrets." not in TEXT


def test_only_the_deploy_job_uses_the_protected_environment() -> None:
    assert {job for job, block in JOBS.items() if "\n    environment:" in block} == {"deploy"}
    assert "\n      name: github-pages\n" in JOBS["deploy"]
    assert "    needs: [build, attest]\n" in JOBS["deploy"]


def test_the_jobs_that_sign_or_publish_run_no_code_of_the_repository() -> None:
    for job in ("attest", "deploy"):
        assert "actions/checkout" not in JOBS[job], f"{job} checks out the repository"


def test_the_published_files_are_the_attested_ones() -> None:
    assert "run: corepack pnpm run build\n" in JOBS["build"]
    assert "scan dir:dist " in JOBS["build"]
    assert re.search(r"upload-pages-artifact@.*\n        with:\n          path: dist\n", BODY)
    assert "name: github-pages\n          path: pages\n" in JOBS["attest"]
    assert "tar -xf pages/artifact.tar -C dist\n" in JOBS["attest"]
    assert re.findall(r'subject-path: "([^"]+)"', JOBS["attest"]) == ["dist/**"] * 2


def test_every_action_of_every_workflow_is_pinned_by_a_full_commit_sha() -> None:
    pinned = re.compile(r"[\w.-]+/[\w./-]+@[0-9a-f]{40}|docker://\S+@sha256:[0-9a-f]{64}")
    for path in sorted(WORKFLOWS.glob("*.yml")):
        for use in re.findall(r"uses: (\S+)", path.read_text(encoding="utf-8")):
            assert pinned.fullmatch(use), f"{path.name}: {use} is not pinned by SHA"
