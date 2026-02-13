import { ErrorInterceptor } from './interceptor/error.interceptor';
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @nx/enforce-module-boundaries */
import { APP_INITIALIZER, ErrorHandler, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { LayoutComponent } from './shared/components/layout/layout.component';
import { HeaderComponent } from './shared/components/header/header.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ApolloModule } from 'apollo-angular';
import { ToastrModule } from 'ngx-toastr';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatChipsModule } from '@angular/material/chips';
import {
    BrowserCacheLocation,
    IPublicClientApplication,
    InteractionType,
    LogLevel,
    PublicClientApplication,
} from '@azure/msal-browser';
import { environment } from './environments/environment.development';
import {
    MsalBroadcastService,
    MsalGuard,
    MsalGuardConfiguration,
    MsalInterceptorConfiguration,
    MsalService,
    MSAL_GUARD_CONFIG,
    MSAL_INSTANCE,
    MSAL_INTERCEPTOR_CONFIG,
} from '@azure/msal-angular';
import { ResponseInterceptor } from './interceptor/response-interceptor';
import { RequestHeadersInterceptor } from './interceptor/request-headers-interceptor';
import { AppConfig } from './app.config';
import { CurrentUserService } from '../services/current-user.service';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCommonModule } from '@angular/material/core';
import { NgxPrintModule } from 'ngx-print';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { OrgChartModule } from 'angular13-organization-chart';
import * as Sentry from "@sentry/angular";
import { ErrorPopupComponent } from './shared/components/error-popup/error-popup.component';
import { GlobalErrorHandler } from './global-error-handler';
import { setupFetchInterceptor } from './fetch-interceptor';
import { GlobalErrorService } from '../services/global-error.service';
import { ApiService } from '../services/apiService.service';

// NgRx Imports
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { rootReducers } from './store';
import { MatterEffects } from './store/matter/matter.effects';

const isIE =
    window.navigator.userAgent.indexOf('MSIE ') > -1 ||
    window.navigator.userAgent.indexOf('Trident/') > -1;

@NgModule({
    declarations: [AppComponent, LayoutComponent],
    imports: [
        BrowserModule,
        RouterModule.forRoot(appRoutes, {
            initialNavigation: 'enabledBlocking',
            onSameUrlNavigation: 'reload',
        }),
        HeaderComponent,
        HttpClientModule,
        ApolloModule,
        BrowserAnimationsModule,
        ToastrModule.forRoot(),
        MatDatepickerModule,
        MatCommonModule,
        ClipboardModule,
        NgxPrintModule,
        MatChipsModule,
        MatInputModule,
        MatAutocompleteModule,
        MatSelectModule,
        OrgChartModule,
        ErrorPopupComponent,
        // NgRx Store
        StoreModule.forRoot(rootReducers),
        EffectsModule.forRoot([MatterEffects]),
        StoreDevtoolsModule.instrument({
            maxAge: 25, // Retains last 25 states
            logOnly: environment.production, // Restrict extension to log-only mode in production
            autoPause: true, // Pauses recording actions when extension window is not open
        })
    ],
    providers: [
        AppConfig,
        {
            provide: APP_INITIALIZER,
            useFactory: (config: AppConfig) => () => config.load(),
            deps: [AppConfig],
            multi: true,
        },
        {
            provide: APP_INITIALIZER,
            useFactory: CurrentUserService.initializeApp,
            deps: [CurrentUserService],
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: ErrorInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: ResponseInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: RequestHeadersInterceptor,
            multi: true,
        },
        {
            provide: MSAL_GUARD_CONFIG,
            useFactory: MSALGuardConfigFactory,
        },
        {
            provide: MSAL_INTERCEPTOR_CONFIG,
            useFactory: MSALInterceptorConfigFactory,
        },
        {
            provide: MSAL_INSTANCE,
            useFactory: MSALInstanceFactory,
        },
        {
            provide: ErrorHandler,
            useClass: GlobalErrorHandler,
        },
        {
            provide: Sentry.TraceService,
            deps: [Router],
        },
        {
            provide: APP_INITIALIZER,
            useFactory: () => () => { console.log() },
            deps: [Sentry.TraceService],
            multi: true,
        },

        MsalService,
        MsalGuard,
        MsalBroadcastService,
        CurrentUserService,
    ],
    bootstrap: [AppComponent],
})
export class AppModule {
    constructor(trace: Sentry.TraceService, errorService: GlobalErrorService, apiService: ApiService) {
        setupFetchInterceptor(errorService, apiService);
    }
}

export function loggerCallback(logLevel: LogLevel, message: string) {
    // console.log("");
}

export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
    const protectedResourceMap = new Map<string, Array<string>>();
    protectedResourceMap.set('https://graph.microsoft.com/v1.0/me', [
        'user.read',
    ]);
    return {
        interactionType: InteractionType.Redirect,
        protectedResourceMap,
    };
}

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
    return {
        interactionType: InteractionType.Redirect,
        authRequest: {
            scopes: ['user.read'],
        },
        loginFailedRoute: '/v2/login',
    };
}

export function GetEnvironemntUrl(environmentName: string): string {
    switch (environmentName) {
        case 'LOCAL':
            return 'http://localhost:5500';
        case 'STAGE':
            return 'https://lawfirm.66.181.74.116.nip.io/';
        case 'QA':
            return 'https://qa-kps-lawfirm.taazaahost.com';
        case 'DEV':
            return 'https://kps-dev-law-firm.taazaahost.com/';
        case 'PROD':
            return 'https://app.pkesq.com';
        case 'PROD1':
            return 'https://app.snapformai.com';
        default:
            throw Error('Unexpected environment name');
    }
}

export function GetEnvironment(): string {
    switch (location.origin) {
        case 'http://localhost:5500': {
            localStorage.setItem('env', "LOCAL");
            return 'LOCAL';
        }
        case 'https://kps-law-firm.taazaahost.com/':
        case 'https://kps-law-firm.taazaahost.com': {
            localStorage.setItem('env', "QA");
            return 'QA';
        }
        case 'https://kps-dev-law-firm.taazaahost.com/':
        case 'https://app.snapformai.com/':
        case 'https://app.snapformai.com':
        case 'https://kps-dev-law-firm.taazaahost.com': {
            localStorage.setItem('env', "DEV");
            return 'DEV';
        }
        case 'https://app.pkesq.com/':
        case 'https://app.pkesq.com': {
            localStorage.setItem('env', "PROD");
            return 'PROD';
        }
        case 'https://kps-stage-law-firm.taazaahost.com/':
        case 'https://kps-stage-law-firm.taazaahost.com':
        case 'https://kps-stage-client-survey.taazaahost.com/':
        case 'https://kps-stage-client-survey.taazaahost.com': {
            localStorage.setItem('env', "STAGE");
            return 'STAGE';
        }
        default:
            throw Error('Unexpected base URL');
    }
}
export function MSALInstanceFactory(): IPublicClientApplication {
    let clientId = localStorage.getItem('clientId');
    let authority = localStorage.getItem('authority');
    let redirectURI = localStorage.getItem('redirectURI');


    if (clientId === null || clientId === undefined) {
        // console.log("clientId value undefined in app.module.ts")
        clientId = environment.clientId;
    }
    if (authority === null || authority === undefined) {
        // console.log("authority value undefined in app.module.ts")
        authority = environment.authority;
    }
    if (redirectURI === null || redirectURI === undefined) {
        // console.log("redirectURI value undefined in app.module.ts")
        redirectURI = environment.redirectURI;
    }
    return new PublicClientApplication({
        auth: {
            clientId: clientId,
            authority: authority,
            redirectUri: redirectURI,
            postLogoutRedirectUri: `${window.location.origin}/login`,
        },
        cache: {
            cacheLocation: BrowserCacheLocation.LocalStorage,
            storeAuthStateInCookie: isIE,
        },
        system: {
            loggerOptions: {
                loggerCallback,
                logLevel: LogLevel.Info,
                piiLoggingEnabled: false,
            },
        },
    });
}
