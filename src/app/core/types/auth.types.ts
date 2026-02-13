export type SsoOk = {
  ok: true;
  action: 'redirect_initiated';
  authority: string;
};

export type SsoErr = {
  ok: false;
  code: string;             // e.g. 'AADSTS90002'
  reason: string;           // short label e.g. 'invalid_tenant'
  message: string;          // user-friendly message
  authority?: string;
  raw?: any;                // raw error object if present
};

export type SsoResult = SsoOk | SsoErr;
