import { SsoErr } from "../types/auth.types";

export async function validateAuthorityUrl(authority: string): Promise<{ ok: true } | SsoErr> {
  try {
    const res = await fetch(`${authority}/v2.0/.well-known/openid-configuration`, { method: 'GET' });
    if (!res.ok) {
      const text = await res.text();
      return {
        ok: false,
        code: 'OIDC_METADATA_HTTP',
        reason: 'authority_unreachable',
        message: 'Microsoft tenant is not reachable. Check the Tenant ID.',
        raw: { status: res.status, body: text }
      };
    }
    const meta = await res.json();
    if (!meta?.authorization_endpoint || !meta?.issuer) {
      return {
        ok: false,
        code: 'OIDC_METADATA_INVALID',
        reason: 'invalid_tenant',
        message: 'Microsoft tenant appears invalid (missing endpoints).',
        raw: meta
      };
    }
    return { ok: true };
  } catch (err: any) {
    return {
      ok: false,
      code: 'OIDC_METADATA_FETCH',
      reason: 'network_error',
      message: err?.message || 'Failed to validate Microsoft tenant.',
      raw: err
    };
  }
}
