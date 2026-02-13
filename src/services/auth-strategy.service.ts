import { Injectable } from '@angular/core';

export enum AuthMode {
  SSO = 'sso',
  MANUAL = 'manual'
}

@Injectable({
  providedIn: 'root'
})
export class AuthStrategyService {
  constructor() {}
  private readonly PUBLIC_OPERATIONS = new Set([
    'userLogin',
    'sendOtpForVerification', 
    'checkOtpForVerification',
    'checkOtpForVerificationForLogin',
    'checkForForgetPassword',
    'forgetPassword',
    'usersForgotLoginDetails',
    'userById',
    'updateTenantUser',
    'inviteById',
    'addTenant',
    'addUserThroughInvite'
  ]);

  getCurrentAuthMode(): AuthMode {
    return localStorage.getItem('manualLogin') === 'true' ? AuthMode.MANUAL : AuthMode.SSO;
  }

  setAuthMode(mode: AuthMode): void {
    localStorage.setItem('manualLogin', mode === AuthMode.MANUAL ? 'true' : 'false');
  }

  isPublicOperation(query: string): boolean {
    return Array.from(this.PUBLIC_OPERATIONS).some(op => query.includes(op));
  }
}