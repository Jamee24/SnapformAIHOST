/* eslint-disable @nx/enforce-module-boundaries */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '../services/apiService.service';
import { Configuration } from '../config/configuration';
import {
    LogLevel,
} from '@azure/msal-browser';

const isIE =
    window.navigator.userAgent.indexOf('MSIE ') > -1 ||
    window.navigator.userAgent.indexOf('Trident/') > -1;

export function loggerCallback(logLevel: LogLevel, message: string) {
    // console.log("");
}
@Injectable()
export class AppConfig {

    private config: any = null;


    constructor(private _http: HttpClient, private _apiService: ApiService) {
    }


    public async load() {
        const env = this.getEnvironment();
        localStorage.setItem('env', env);
        const fileName = "assets/config/config." + env + ".json";
        try {
            const data = await this._http.get<Configuration>(fileName).toPromise();
            this.processConfigData(data!);

        } catch (error) {
            console.error('Config loading failed:', error);
        }
    }
    
    private processConfigData(data: Configuration) {
        const storedToken       = localStorage.getItem('token');
        const storedTenantId    = localStorage.getItem('tenantId');
        const storedClientId = localStorage.getItem('clientId');
        const storedApiGateway = localStorage.getItem('apiGateWayUrl');
        const storedAuthority = localStorage.getItem('authority');
        
        this._apiService.ConfigurationModel = data;
        
        if (storedToken) this._apiService.ConfigurationModel.token = storedToken;
        // Only use tenant ID from localStorage if it exists (from API call)
        if (storedTenantId) this._apiService.ConfigurationModel.tenantId = storedTenantId;
        // Use stored clientId from tenant data, fallback to config
        if (storedClientId) {
            this._apiService.ConfigurationModel.clientId = storedClientId;
        } else if (data.clientId) {
              this._apiService.ConfigurationModel.clientId = data.clientId;
        }
        if (storedApiGateway) {
            this._apiService.ConfigurationModel.apiGateWayUrl = storedApiGateway;
        } else {
            localStorage.setItem('apiGateWayUrl', data.apiGateWayUrl);
        }
        if (storedAuthority) {
            this._apiService.ConfigurationModel.authority = storedAuthority;
        } else if (data.authority) {
            localStorage.setItem('authority', data.authority.toString());
        }
        
        localStorage.setItem('environmenrName', data.environmentName);
        if (data.redirectURI) {
            localStorage.setItem('redirectURI', data.redirectURI.toString());
        }
    }

    public getEnvironment(): string {
        switch (location.origin) {
            case 'http://localhost:5500': return 'LOCAL';
            case 'https://kps-law-firm.taazaahost.com/': return 'QA';
            case 'https://kps-law-firm.taazaahost.com': return 'QA';
            case 'https://app.pkesq.com/': return 'PROD';
            case 'https://app.pkesq.com': return 'PROD';
            case 'https://kps-stage-law-firm.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-law-firm.taazaahost.com': return 'STAGE';
            case 'https://kps-dev-law-firm.taazaahost.com/': return 'DEV';
            case 'https://kps-dev-law-firm.taazaahost.com': return 'DEV';
            case 'https://kps-stage-client-survey.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-client-survey.taazaahost.com': return 'STAGE';

            case 'https://survey.snapformai.com': return 'PROD1';
            case 'https://survey.snapformai.com/': return 'PROD1';

            case 'https://app.snapformai.com/': return 'PROD1';
            case 'https://app.snapformai.com': return 'PROD1';


            default: throw Error('Unexpected base URL');
        }
    }
}


