"""Google Cloud credentials for Vertex AI (ADC locally, WIF on Vercel)."""

from __future__ import annotations

import logging
import os
from pathlib import Path
from typing import Any

from google.auth.exceptions import RefreshError
from google.auth.identity_pool import Credentials, SubjectTokenSupplier

from app.runtime import get_request_oidc_token, is_vercel

logger = logging.getLogger("ink_in_blue.gcp_credentials")

_CLOUD_PLATFORM_SCOPE = ("https://www.googleapis.com/auth/cloud-platform",)
_cached_wif_credentials: Credentials | None = None


def _env(name: str, default: str = "") -> str:
    return (os.getenv(name) or default or "").strip()


def _read_oidc_token_from_file() -> str | None:
    path = _env("VERCEL_OIDC_TOKEN_FILE")
    if not path:
        return None
    try:
        text = Path(path).read_text(encoding="utf-8").strip()
    except OSError as exc:
        raise RefreshError(f"Could not read VERCEL_OIDC_TOKEN_FILE: {exc}") from exc
    return text or None


def resolve_vercel_oidc_token() -> str:
    """Resolve the current Vercel OIDC subject token.

    Order:
    1. Per-request header captured by middleware (`x-vercel-oidc-token`)
    2. `VERCEL_OIDC_TOKEN` env (builds / some local vercel flows)
    3. `VERCEL_OIDC_TOKEN_FILE` contents
    """
    token = get_request_oidc_token()
    if token:
        return token

    token = _env("VERCEL_OIDC_TOKEN") or None
    if token:
        return token

    token = _read_oidc_token_from_file()
    if token:
        return token

    raise RefreshError(
        "Missing Vercel OIDC token. Expected request header "
        "x-vercel-oidc-token, or VERCEL_OIDC_TOKEN / VERCEL_OIDC_TOKEN_FILE."
    )


class VercelOidcSubjectTokenSupplier(SubjectTokenSupplier):
    """Supply Vercel OIDC JWTs for Workload Identity Federation exchange."""

    def get_subject_token(self, context, request):  # noqa: ANN001, ARG002
        return resolve_vercel_oidc_token()


def wif_config_from_env() -> dict[str, str]:
    """Collect WIF settings. Raises RuntimeError when required values are missing."""
    project_id = _env("GOOGLE_CLOUD_PROJECT") or _env("GCP_PROJECT_ID")
    project_number = _env("GCP_PROJECT_NUMBER")
    service_account = _env("GCP_SERVICE_ACCOUNT_EMAIL")
    pool_id = _env("GCP_WORKLOAD_IDENTITY_POOL_ID", "vercel")
    provider_id = _env("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID", "vercel")
    audience_override = _env("GCP_AUDIENCE")

    missing = [
        name
        for name, value in (
            ("GOOGLE_CLOUD_PROJECT or GCP_PROJECT_ID", project_id),
            ("GCP_PROJECT_NUMBER", project_number),
            ("GCP_SERVICE_ACCOUNT_EMAIL", service_account),
            ("GCP_WORKLOAD_IDENTITY_POOL_ID", pool_id),
            ("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID", provider_id),
        )
        if not value
    ]
    if missing:
        raise RuntimeError(
            "Vertex AI on Vercel requires Workload Identity Federation. "
            f"Missing: {', '.join(missing)}. "
            "See docs/DEPLOYMENT.md. "
            "Alternative (confirm AI Studio billing first): set "
            "GOOGLE_GENAI_USE_VERTEXAI=false and GOOGLE_API_KEY."
        )

    audience = audience_override or (
        f"//iam.googleapis.com/projects/{project_number}/locations/global/"
        f"workloadIdentityPools/{pool_id}/providers/{provider_id}"
    )
    impersonation_url = (
        "https://iamcredentials.googleapis.com/v1/projects/-/"
        f"serviceAccounts/{service_account}:generateAccessToken"
    )
    return {
        "project_id": project_id,
        "audience": audience,
        "impersonation_url": impersonation_url,
        "pool_id": pool_id,
        "provider_id": provider_id,
        "service_account": service_account,
    }


def build_vercel_wif_credentials() -> Credentials:
    """Build external-account credentials that exchange Vercel OIDC → GCP access."""
    cfg = wif_config_from_env()
    logger.info(
        "Building Vertex WIF credentials pool=%s provider=%s sa=%s",
        cfg["pool_id"],
        cfg["provider_id"],
        cfg["service_account"],
    )
    return Credentials(
        audience=cfg["audience"],
        subject_token_type="urn:ietf:params:oauth:token-type:jwt",
        token_url="https://sts.googleapis.com/v1/token",
        credential_source=None,
        subject_token_supplier=VercelOidcSubjectTokenSupplier(),
        service_account_impersonation_url=cfg["impersonation_url"],
        scopes=list(_CLOUD_PLATFORM_SCOPE),
    )


def get_vertex_credentials() -> Any | None:
    """Return credentials for Vertex: WIF on Vercel, None (ADC) locally."""
    global _cached_wif_credentials

    if not is_vercel():
        return None

    if _cached_wif_credentials is None:
        _cached_wif_credentials = build_vercel_wif_credentials()
    return _cached_wif_credentials


def reset_vertex_credentials_cache() -> None:
    """Test helper to clear the cached WIF credentials object."""
    global _cached_wif_credentials
    _cached_wif_credentials = None
