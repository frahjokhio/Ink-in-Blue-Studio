"""JSON extraction helpers used by Gemini/Codex providers."""

from app.gemini import _extract_json_array, _extract_json_payload


def test_extract_json_object_with_raw_newlines_in_caption():
    raw = (
        '{\n'
        '  "caption": "Line one\n'
        'Line two with calm watercolor.",\n'
        '  "hashtags": ["#inkinblue", "#watercolor"]\n'
        "}"
    )
    data = _extract_json_payload(raw)
    assert data["caption"] == "Line one\nLine two with calm watercolor."
    assert data["hashtags"] == ["#inkinblue", "#watercolor"]


def test_extract_json_array_still_works():
    data = _extract_json_payload(
        '[{"headline":"Quiet colors","body":"Five soft minutes."}]'
    )
    assert data[0]["headline"] == "Quiet colors"


def test_extract_json_array_tolerates_trailing_comma_and_smart_quotes():
    raw = (
        "[\n"
        '  {"headline": “Quiet colors”, "body": “Five soft minutes.”},\n'
        "]\n"
    )
    data = _extract_json_array(raw)
    assert data[0]["headline"] == "Quiet colors"
    assert "Five soft minutes" in data[0]["body"]


def test_extract_json_array_accepts_headline_only_items():
    data = _extract_json_array('[{"headline":"Only a hook"}]')
    assert data[0]["headline"] == "Only a hook"
    assert data[0]["body"] == "Only a hook"
