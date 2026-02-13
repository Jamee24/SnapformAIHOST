export function normalizeMsalError(e: any, authority?: string) {
  const code =
    e?.errorCodes?.[0] ||               // MSAL often provides numeric code array
    e?.errorCode ||                     // sometimes a string code
    (/\bAADSTS\d{5}\b/.exec(e?.message || e?.error_description || '') || [])[0] ||
    'MSAL_ERROR';

  const reason =
    e?.error ||                          // e.g. 'invalid_tenant'
    (code === '90002' || code === 'AADSTS90002' ? 'invalid_tenant' :
      code === '65001' || code === 'AADSTS65001' ? 'consent_required' :
        code === '700016' || code === 'AADSTS700016' ? 'invalid_client' :
          'msal_error');

  // Default message map
  const map: Record<string, string> = {
    invalid_tenant: 'Tenant not found. Please verify the Tenant ID.',
    invalid_client: 'Client ID/app registration is not valid for this tenant.',
    redirect_uri_mismatch: 'Redirect URI does not match your Azure app registration.',
    consent_required: 'Admin consent is required in your tenant for this application.',
    msal_error: 'Unable to start Microsoft login. Please try again.'
  };

  return {
    ok: false as const,
    code: typeof code === 'number' ? `AADSTS${code}` : `${code}`,
    reason,
    message: e?.error_description || e?.message || map[reason] || map['msal_error'],
    authority,
    raw: e
  };
}
