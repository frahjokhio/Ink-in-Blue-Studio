"""Server-side carousel outline save tests."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import saved_carousels
from app.main import app


@pytest.fixture()
def save_dir(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    target = tmp_path / "saved-carousels"
    monkeypatch.setattr(saved_carousels, "get_save_dir", lambda: target)
    monkeypatch.setattr(saved_carousels, "ROOT", tmp_path)
    monkeypatch.setattr(saved_carousels, "is_vercel", lambda: False)
    return target


@pytest.fixture()
def client(save_dir: Path):
    return TestClient(app)


def test_save_carousel_writes_json(save_dir: Path):
    record = saved_carousels.save_carousel(
        slides=[
            {
                "role": "Hook / Cover",
                "headline": "They call it a small art business",
                "body": "Creating something of your own is quiet, heavy work.",
            },
            {
                "role": "Insight / Tension",
                "headline": "Living two lives in one day",
                "body": "Guilt quietly takes its place.",
            },
        ],
        idea="small art business while working full time",
        provider="gemini",
        source="generate",
    )
    assert record["slide_count"] == 2
    assert record["provider"] == "gemini"
    path = save_dir / record["filename"]
    assert path.is_file()
    data = json.loads(path.read_text(encoding="utf-8"))
    assert data["slides"][0]["headline"].startswith("They call it")
    assert data["idea"] == "small art business while working full time"


def test_save_rejects_empty_slides():
    with pytest.raises(ValueError, match="at least one slide"):
        saved_carousels.save_carousel(slides=[])


def test_api_save_and_list(client: TestClient, save_dir: Path):
    res = client.post(
        "/api/saved-carousels",
        json={
            "idea": "watercolor guilt",
            "provider": "codex",
            "source": "manual",
            "slides": [
                {
                    "role": "Hook / Cover",
                    "headline": "Hook one",
                    "body": "Body one",
                }
            ],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["slide_count"] == 1
    assert body["provider"] == "codex"
    assert (save_dir / body["filename"]).is_file()

    listed = client.get("/api/saved-carousels")
    assert listed.status_code == 200
    payload = listed.json()
    assert payload["count"] >= 1
    assert payload["items"][0]["id"] == body["id"]

    got = client.get(f"/api/saved-carousels/{body['id']}")
    assert got.status_code == 200
    assert got.json()["slides"][0]["headline"] == "Hook one"


def test_api_save_rejects_empty(client: TestClient):
    res = client.post("/api/saved-carousels", json={"slides": []})
    assert res.status_code == 400


def test_vercel_uses_tmp_save_dir(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("TMPDIR", str(tmp_path))
    target = saved_carousels.get_save_dir()
    assert target == tmp_path / "ink-in-blue-saved-carousels"
    record = saved_carousels.save_carousel(
        slides=[{"role": "Hook / Cover", "headline": "A", "body": "B"}],
        provider="gemini",
        source="generate",
    )
    assert record["ephemeral"] is True
    assert (target / record["filename"]).is_file()
