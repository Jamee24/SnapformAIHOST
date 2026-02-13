// eslint-disable-next-line @nx/enforce-module-boundaries
import { Injectable } from '@angular/core';

import { BehaviorSubject } from 'rxjs';
import { Configuration } from '../../src/config/configuration';

@Injectable({
    providedIn: 'root',
})

export class ApiService {
    private MatterDetailsModelValue!: Configuration;


    private userSource$ = new BehaviorSubject<boolean>(false);
    private userSourceDownloading$ = new BehaviorSubject<boolean>(false);
    loading = this.userSource$.asObservable();
    downloading = this.userSourceDownloading$.asObservable();

    get ConfigurationModel() {
        return this.MatterDetailsModelValue;
    }
    set ConfigurationModel(value: Configuration) {
        this.MatterDetailsModelValue = value;
    }

    setLoading(data: any) {
        this.userSource$.next(data);
    }
    setDownloading(data: any) {
        this.userSourceDownloading$.next(data);
    }
}