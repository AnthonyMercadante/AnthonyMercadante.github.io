"""Save real runs of the aircraft archive pipeline for the case study.

The archive is invented by the aircraft project's own demo command, so no museum
material is read. Run it with that project's environment:

    uv run --project ../AircraftIdentificationAI python scripts/record-aircraft-demo.py ../AircraftIdentificationAI
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from archive_catalog.config import load_config
from archive_catalog.fixtures import create_demo
from archive_catalog.pipeline import DEPENDS, Pipeline, summary
from archive_catalog.workspace import build_workspace
from openpyxl import load_workbook

# The last commit of the 2024 project.
LEGACY = "aca20095b4008d90a7184816e0bd98cdc40dcd75"
MATCHER = "tools/metadata_infor_matcher/metadata_infor_matcher.py"

project = Path(sys.argv[1]).resolve()
site = Path(__file__).resolve().parents[1]


def legacy_matches(folder: Path) -> dict[str, str]:
    """Run the unchanged 2024 matching functions. The rest of that script needs museum files."""
    source = subprocess.run(
        ["git", "-C", str(project), "show", f"{LEGACY}:{MATCHER}"],
        check=True,
        capture_output=True,
        encoding="utf-8",
    ).stdout
    functions = source[source.index("def get_suffix_list") : source.index("def load_metadata")]
    space: dict = {"os": os}
    exec(functions, space)
    found = {}
    workbook = load_workbook(folder / "catalog.xlsx")
    for sheet in workbook.worksheets:
        box = sheet.title.lower().replace(" ", "-")
        rows = sheet.iter_rows(min_row=2, max_col=1, values_only=True)
        # The script pairs each number with its description. The number is kept here instead.
        numbers = space["create_dates_array"]([(str(row[0]), str(row[0])) for row in rows if row[0]])
        for name, number in space["find_matches"](numbers, str(folder / "scans" / box)):
            if number != "None":
                found[f"{box}/{name}"] = number
    return found


with tempfile.TemporaryDirectory() as temporary:
    folder = Path(temporary) / "archive"
    config = create_demo(folder)
    runs = {}

    def run(name: str):
        result = Pipeline(load_config(config)).run()
        runs[name] = {"stages": result.status, "errors": result.errors}
        return result

    first = run("first")
    data = json.loads(json.dumps(first.data))
    counts = summary(first.data)
    build_workspace(
        folder / "run",
        folder / "workspace",
        project / "studies" / "enrichment" / "results-2.json",
    )
    catalog_before = (folder / "run" / "catalog.json").read_bytes()
    run("again")
    assert (folder / "run" / "catalog.json").read_bytes() == catalog_before

    workbook = load_workbook(folder / "catalog.xlsx")
    workbook["Box 2"]["B3"] = "Engine stand after repainting"
    workbook.save(folder / "catalog.xlsx")
    run("edited")

    rights = folder / "rights.csv"
    good = rights.read_text(encoding="utf-8")
    rights.write_text(good.replace("approved", "aproved", 1), encoding="utf-8")
    run("broken")
    rights.write_text(good, encoding="utf-8")
    run("resumed")

    old = legacy_matches(folder)
    rows = data["metadata"]["rows"]
    records = {
        scan["path"]: (record, scan)
        for record in data["catalog"]["records"]
        for scan in record["scans"]
    }
    problems = {scan["path"]: scan["problem"] for scan in data["inventory"]["scans"]}
    scans = []
    for match in data["match"]["matches"]:
        record, scan = records.get(match["path"], ({}, {}))
        scans.append(
            {
                "path": match["path"],
                "legacyRow": old.get(match["path"], ""),
                "status": match["status"],
                "number": match["number"],
                "rows": [rows[position]["raw_number"] for position in match["rows"]],
                "note": match["note"],
                "problem": problems[match["path"]],
                "rights": record.get("rights", {}).get("status", ""),
                "preview": scan.get("preview", ""),
                "sameFileAs": scan.get("same_file_as", []),
                "suggestions": scan.get("suggestions", []),
            }
        )

    revision = subprocess.run(
        ["git", "-C", str(project), "rev-parse", "HEAD"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    saved = {
        "revision": revision,
        "legacyRevision": LEGACY,
        "depends": {stage: list(names) for stage, names in DEPENDS.items()},
        "counts": counts,
        "runs": runs,
        "scans": scans,
    }
    target = site / "src" / "data" / "aircraftRuns.json"
    target.write_text(json.dumps(saved, indent=2) + "\n", encoding="utf-8", newline="\n")

    demo = site / "public" / "demos" / "aircraft"
    shutil.rmtree(demo, ignore_errors=True)
    shutil.copytree(folder / "workspace", demo)
    page = demo / "index.html"
    html = page.read_text(encoding="utf-8")
    for before, after in (
        ("<title>Archive review</title>", "<title>Archive review demo with invented records</title>"),
        ("<h1>Archive review</h1>", "<h1>Archive review demo: invented records</h1>"),
    ):
        assert before in html
        html = html.replace(before, after)
    page.write_text(html, encoding="utf-8", newline="\n")
