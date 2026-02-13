// eslint-disable-next-line @nx/enforce-module-boundaries
import { Injectable } from '@angular/core';
import { Configuration } from '../config/configuration';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})

export class ApiService {
    private MatterDetailsModelValue!: Configuration;


    private userSource$ = new BehaviorSubject<boolean>(false);
    private userSourceDownloading$ = new BehaviorSubject<boolean>(false);
    loading = this.userSource$.asObservable();
    downloading = this.userSourceDownloading$.asObservable();

    constructor() {
        // Initialize with empty config first, then load from localStorage asynchronously
        this.MatterDetailsModelValue = new Configuration();
        setTimeout(() => this.initializeFromLocalStorage(), 0);
    }

    private initializeFromLocalStorage(): void {
        // Only restore critical values for faster startup
        this.MatterDetailsModelValue.token = localStorage.getItem('token') || undefined;
        this.MatterDetailsModelValue.tenantId = localStorage.getItem('tenantId') || '';
        this.MatterDetailsModelValue.apiGateWayUrl = localStorage.getItem('apiGateWayUrl') || '';
        this.MatterDetailsModelValue.clientId = localStorage.getItem('clientId') || '';
    }

    get ConfigurationModel() {
        return this.MatterDetailsModelValue;
    }
    set ConfigurationModel(value: Configuration) {
        this.MatterDetailsModelValue = value;
        
        // Save important values to localStorage when ConfigurationModel is set
        if (value.token) {
            localStorage.setItem('token', value.token);
        }
        if (value.tenantId) {
            localStorage.setItem('tenantId', value.tenantId);
        }
        if (value.clientId) {
            localStorage.setItem('clientId', value.clientId);
        }
        if (value.apiGateWayUrl) {
            localStorage.setItem('apiGateWayUrl', value.apiGateWayUrl);
        }
        if (value.authority) {
            localStorage.setItem('authority', value.authority);
        }
    }

    updateFromLocalStorage(): void {
        // Update ConfigurationModel with current localStorage values
        if (this.MatterDetailsModelValue) {
            const storedToken = localStorage.getItem('token');
            const storedTenantId = localStorage.getItem('tenantId');
            
            if (storedToken) {
                this.MatterDetailsModelValue.token = storedToken;
            }
            if (storedTenantId) {
                this.MatterDetailsModelValue.tenantId = storedTenantId;
            }
        }
    }

    setLoading(data: any) {
        this.userSource$.next(data);
    }
    setDownloading(data: any) {
        this.userSourceDownloading$.next(data);
    }
}