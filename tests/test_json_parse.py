"""JSON extraction helpers used by Gemini/Codex providers."""

from app.gemini import _extract_json_payload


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
