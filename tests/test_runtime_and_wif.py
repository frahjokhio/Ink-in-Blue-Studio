"""Runtime flags, Codex gating, and Vercel WIF credential helpers."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from google.auth.exceptions import RefreshError
from starlette.responses import JSONResponse
from starlette.routing import Route

from app import gcp_credentials, runtime
from app.main import app


@pytest.fixture(autouse=True)
def _reset_runtime_state(monkeypatch: pytest.MonkeyPatch):
    runtime.reset_request_oidc_token()
    gcp_credentials.reset_vertex_credentials_cache()
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("VERCEL_OIDC_TOKEN", raising=False)
    monkeypatch.delenv("VERCEL_OIDC_TOKEN_FILE", raising=False)
    yield
    runtime.reset_request_oidc_token()
    gcp_credentials.reset_vertex_credentials_cache()


def test_is_vercel_and_codex_available_local(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("VERCEL", raising=False)
    assert runtime.is_vercel() is False
    assert runtime.codex_available() is True


def test_codex_unavailable_on_vercel(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL", "1")
    assert runtime.is_vercel() is True
    assert runtime.codex_available() is False


def test_resolve_oidc_token_prefers_request_context(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL_OIDC_TOKEN", "env-token")
    runtime.set_request_oidc_token("header-token")
    assert gcp_credentials.resolve_vercel_oidc_token() == "header-token"


def test_resolve_oidc_token_falls_back_to_env(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL_OIDC_TOKEN", "env-token")
    runtime.reset_request_oidc_token()
    assert gcp_credentials.resolve_vercel_oidc_token() == "env-token"


def test_resolve_oidc_token_errors_when_missing():
    with pytest.raises(RefreshError, match="Missing Vercel OIDC token"):
        gcp_credentials.resolve_vercel_oidc_token()


def test_wif_config_requires_project_number(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("GOOGLE_CLOUD_PROJECT", "ink-in-blue-studio")
    monkeypatch.delenv("GCP_PROJECT_NUMBER", raising=False)
    monkeypatch.setenv("GCP_SERVICE_ACCOUNT_EMAIL", "sa@example.iam.gserviceaccount.com")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_ID", "vercel")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID", "vercel")
    with pytest.raises(RuntimeError, match="GCP_PROJECT_NUMBER"):
        gcp_credentials.wif_config_from_env()


def test_build_vercel_wif_credentials(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("GOOGLE_CLOUD_PROJECT", "ink-in-blue-studio")
    monkeypatch.setenv("GCP_PROJECT_NUMBER", "123456789012")
    monkeypatch.setenv("GCP_SERVICE_ACCOUNT_EMAIL", "sa@ink-in-blue-studio.iam.gserviceaccount.com")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_ID", "vercel")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID", "vercel")

    creds = gcp_credentials.build_vercel_wif_credentials()
    assert creds.service_account_email == "sa@ink-in-blue-studio.iam.gserviceaccount.com"
    assert "workloadIdentityPools/vercel/providers/vercel" in creds._audience


def test_get_vertex_credentials_none_locally(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("VERCEL", raising=False)
    assert gcp_credentials.get_vertex_credentials() is None


def test_get_vertex_credentials_wif_on_vercel(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("GOOGLE_CLOUD_PROJECT", "ink-in-blue-studio")
    monkeypatch.setenv("GCP_PROJECT_NUMBER", "123456789012")
    monkeypatch.setenv("GCP_SERVICE_ACCOUNT_EMAIL", "sa@ink-in-blue-studio.iam.gserviceaccount.com")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_ID", "vercel")
    monkeypatch.setenv("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID", "vercel")

    first = gcp_credentials.get_vertex_credentials()
    second = gcp_credentials.get_vertex_credentials()
    assert first is not None
    assert first is second


def test_providers_endpoint_marks_codex_unavailable_on_vercel(
    monkeypatch: pytest.MonkeyPatch,
):
    monkeypatch.setenv("VERCEL", "1")
    client = TestClient(app)
    res = client.get("/api/providers")
    assert res.status_code == 200
    body = res.json()
    assert body["runtime"]["vercel"] is True
    assert body["runtime"]["codex_available"] is False
    by_id = {p["id"]: p for p in body["providers"]}
    assert by_id["gemini"]["available"] is True
    assert by_id["codex"]["available"] is False
    assert "unavailable on Vercel" in (by_id["codex"]["reason"] or "")


def test_codex_api_rejected_on_vercel(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("VERCEL", "1")
    client = TestClient(app)
    res = client.post(
        "/api/suggest",
        json={"headline": "Hello", "body": "Soft", "provider": "codex"},
    )
    assert res.status_code == 503
    assert "unavailable on Vercel" in res.json()["detail"]


def test_oidc_middleware_sets_request_token():
    captured: dict[str, str | None] = {"token": None}

    async def _probe(_request):  # noqa: ANN001
        captured["token"] = runtime.get_request_oidc_token()
        return JSONResponse({"ok": True})

    route = Route("/api/_oidc_probe_temp", _probe, methods=["GET"])
    app.router.routes.append(route)
    try:
        client = TestClient(app)
        res = client.get("/api/_oidc_probe_temp", headers={"x-vercel-oidc-token": "probe-token"})
        assert res.status_code == 200
        assert captured["token"] == "probe-token"
        assert runtime.get_request_oidc_token() is None
    finally:
        app.router.routes.remove(route)
