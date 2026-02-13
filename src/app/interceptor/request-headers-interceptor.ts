/* eslint-disable @nx/enforce-module-boundaries */
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { MsalGuardConfiguration, MsalInterceptorConfiguration, MsalService, MSAL_GUARD_CONFIG, MSAL_INTERCEPTOR_CONFIG } from "@azure/msal-angular";
import { AuthenticationResult } from "@azure/msal-browser";

import { catchError, Observable, switchMap } from "rxjs";
import { ApiService } from "../../services/apiService.service";
import { CurrentUserService } from "../../services/current-user.service";


@Injectable()
export class RequestHeadersInterceptor implements HttpInterceptor {


    constructor(@Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
        @Inject(MSAL_INTERCEPTOR_CONFIG) private msalInterceptorConfig: MsalInterceptorConfiguration,
        private msalService: MsalService, private _router: Router, private _apiService: ApiService,
        private currentUserService: CurrentUserService) { }


    public intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {


        // Skip MSAL for config/static files
        if (req.url.includes("config/") || req.url.includes("remoteEntry.js") ||
            req.url.includes("https://kings-probate-2.s3") ||
            req.url.includes("https://kings-probate-prod.s3.amazonaws.com")) {
            return next.handle(req);
        }

        // Skip auth for public operations
        const body: any = req.body;
        if (body?.query && this.isPublicOperation(body.query)) {
            const headers = req.headers
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer Z2V0TGlzdE9mVGVuYW50`);
            return next.handle(req.clone({ headers }));
        }

        // Skip SSO auth completely if on register page with inviteId
        const currentUrl = window.location.href;
        if (currentUrl.includes('/register') && currentUrl.includes('inviteId=')) {
            const headers = req.headers
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer Z2V0TGlzdE9mVGVuYW50`);
            return next.handle(req.clone({ headers }));
        }

        // Route to appropriate auth strategy
        if (this.currentUserService.isManualLogin()) {
            return this.handleManualAuth(req, next);
        }

        return this.handleSSOAuth(req, next);
    }

    private handleManualAuth(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const headers = req.headers
            .set('Content-Type', 'application/json')
            .set('tenantId', this.currentUserService.getProperty('tenantId') || '')
            .set('Authorization', `Bearer ${this.currentUserService.getToken()}`);
        return next.handle(req.clone({ headers }));
    }

    private handleSSOAuth(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const storedToken = this.currentUserService.getToken();
        const tenantId = this.currentUserService.getProperty('tenantId');
        const accounts = this.msalService.instance.getAllAccounts();

        // ✅ If we already have token → use it
        if (storedToken && tenantId && tenantId !== 'common' && tenantId !== 'organizations') {
            const headers = req.headers
                .set('Content-Type', 'application/json')
                .set('tenantId', tenantId || '')
                .set('Authorization', `Bearer ${storedToken}`);
            return next.handle(req.clone({ headers }));
        }

        // ✅ If no token but MSAL has accounts → try silent token acquisition
        if (accounts.length > 0 && tenantId && tenantId !== 'common' && tenantId !== 'organizations') {
            const account = accounts[0];
            const scopes = ['openid', 'profile', 'User.Read', 'email'];

            return this.msalService.acquireTokenSilent({ scopes, account }).pipe(
                switchMap((result: AuthenticationResult) => {
                    this.currentUserService.updateToken(result.accessToken, true);
                    this._apiService.ConfigurationModel.token = result.accessToken;
                    const headers = req.headers
                        .set('Content-Type', 'application/json')
                        .set('tenantId', tenantId || '')
                        .set('Authorization', `Bearer ${result.accessToken}`);
                    return next.handle(req.clone({ headers }));
                }),
                catchError(() => {
                    const headers = req.headers
                        .set('Content-Type', 'application/json')
                        .set('tenantId', tenantId || '')
                        .set('Authorization', `Bearer ${storedToken || 'Z2V0TGlzdE9mVGVuYW50'}`);
                    return next.handle(req.clone({ headers }));
                })
            );
        }

        // ❌ Final fallback
        const headers = req.headers
            .set('Content-Type', 'application/json')
            .set('tenantId', tenantId || '')
            .set('Authorization', `Bearer ${storedToken || 'Z2V0TGlzdE9mVGVuYW50'}`);
        return next.handle(req.clone({ headers }));
    }

    private isPublicOperation(query: string): boolean {
        const publicOperations = [
            'getTenantsList',
            'forgotPassword',
            'resetPassword',
            'registerUser',
            'checkForInviteId'
        ];
        return publicOperations.some(op => query.includes(op));
    }
}