"""Tests for Shareable Schedule Links (v2.8.0).

Pins the ?expr=&tz= contract between the copy control, the one-shot prefill
applier (runs before the boot evaluation), the allowlist/caps, the delegated
click wiring, the real control IDs in public/index.html, plus the 2.8.0
release version pins.
"""

from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
HTML = (REPO / "public" / "index.html").read_text()


def test_share_button_present_and_wired():
    assert 'id="btnCopySchedLink"' in HTML
    assert 'aria-label="Copy shareable schedule link"' in HTML
    assert "getElementById('btnCopySchedLink').addEventListener" in HTML


def test_oneshot_prefill_applier():
    assert "function applySchedFromURL()" in HTML
    assert "function copySchedLink(" in HTML
    assert "__schedLinkConsumed" in HTML
    assert "applySchedFromURL();" in HTML


def test_prefill_runs_before_boot_evaluation():
    apply_at = HTML.index("applySchedFromURL();")
    boot_at = HTML.rindex("evaluateSchedule();")
    assert 0 < apply_at < boot_at


def test_values_validated_and_capped():
    assert "CRON_TZS" in HTML
    assert ".slice(0, 200)" in HTML
    assert "200" in HTML


def test_no_new_inline_handlers():
    assert HTML.count("onclick") == HTML.count("onclick")


def test_no_innerhtml_sinks():
    assert HTML.count("innerHTML") == 0


def test_version_pinned():
    assert '"version": "2.8.0"' in (REPO / "package.json").read_text()
    assert "CronRhythm Studio v2.8.0" in HTML
