/* eslint-disable @nx/enforce-module-boundaries */
import { Inject, Injectable } from '@angular/core';
import { MSAL_GUARD_CONFIG, MSAL_INTERCEPTOR_CONFIG, MsalGuardConfiguration, MsalInterceptorConfiguration, MsalService } from '@azure/msal-angular';
import { Router } from '@angular/router';
import { ApiService } from './apiService.service';

@Injectable({
    providedIn: 'root',
})


export class TokenService {
    constructor(@Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
        @Inject(MSAL_INTERCEPTOR_CONFIG) private msalInterceptorConfig: MsalInterceptorConfiguration,
        private authService: MsalService, private _router: Router, private _apiService: ApiService) { }


    public GetToken() {
        const accounts = this.authService.instance.getAllAccounts();
        const account = accounts[0];
        const accessTokenRequest = {
            scopes: ["user.read"],
            account: account,
        };
        this.authService.instance
            .acquireTokenSilent(accessTokenRequest)
            .then( (accessTokenResponse) => {
                // Acquire token silent success
                const accessToken = accessTokenResponse.accessToken;
                if (this._apiService.ConfigurationModel) {
                    this._apiService.ConfigurationModel.token = accessToken;
                }
                window.localStorage.setItem('isTokenSet', "true");
                window.localStorage.setItem('token', accessToken);
            })
            .catch(function (error) {

                console.log(error);
            });
    }

}


