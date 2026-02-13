import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, tap } from 'rxjs';
import { ORGANIZATION_MATTERS_QUERY_FETCH } from '../GraphQL/queries';
import { EDIT_FIRM_LOCATION_MUTATION } from '../GraphQL/mutation';
import { ApiService } from 'src/services/apiService.service';
import { ToastService } from '@kingprobate/modules/shared/ui';

@Injectable({
    providedIn: 'root'
})
export class AdminService {

    tenantId: string = '';
    authToken: string = '';
    private apiUrl: string = '';
    header!: HttpHeaders;

    constructor(
        private http: HttpClient,
        private apiService: ApiService,
        private toastService: ToastService
    ) {
        this.refreshHeaders();
    }

    private refreshHeaders(): void {
        this.tenantId = this.apiService.ConfigurationModel?.tenantId || '';
        this.authToken = `Bearer ${this.apiService.ConfigurationModel?.token || ''}`;
        this.apiUrl = this.apiService.ConfigurationModel?.apiGateWayUrl || '';
        this.header = new HttpHeaders({
            'Content-Type': 'application/json',
            tenantId: this.tenantId,
            Authorization: this.authToken,
        });
    }

    getListByFetch(query: any): Observable<any> {
        const body = {
            query: query,
        };
        return this.http.post<any>(this.apiUrl, body).pipe(
            tap(() => this.setLoading(true)),
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                this.setLoading(false);
                return of(null);
            }),
            tap(() => this.setLoading(false))
        );
    }
    getCourts(query: any): Observable<any> {
        const body = {
            query: query,
        };
        return this.http.post<any>(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            tap(() => this.setLoading(true)),
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                this.setLoading(false);
                return of(null);
            }),
            tap(() => this.setLoading(false))
        );
    }
    getJudges(query: any): Observable<any> {
        const body = {
            query: query,
        };
        return this.http.post<any>(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            tap(() => this.setLoading(true)),
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                this.setLoading(false);
                return of(null);
            }),
            tap(() => this.setLoading(false))
        );
    }
    addJudge(query: any, payload: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                input: payload,
            },
        };

        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    updateJudge(query: any, payload: any, matterData: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                model: payload,
                matterData: matterData,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    addCourt(query: any, payload: any): Observable<any> {
        const body = {
            query: query,
            variables: {
                input: payload,
            },
        };
        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    updateCourt(query: any, payload: any, matterData: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                input: payload,
                matterData: matterData,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    addLocation(query: any, payload: any): Observable<any> {
        const body = {
            query: query,
            variables: {
                input: payload,
            },
        };
        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }

    addLocationManual(payload: any): Observable<any> {
        const query = `mutation{
            createFirmLocation(user: {
                address: "${payload.address}",
                city: "${payload.city}",
                state: "${payload.state}",
                firmLocation: "${payload.firmLocation}",
                zipCode: "${payload.zipCode}",
                phoneNumber: "${payload.phoneNumber}",
                tenantId: "${payload.tenantId}",
                isPrimaryAddress: ${payload.isPrimaryAddress},
                isActive: ${payload.isActive},
                country: "${payload.country}"
                sourceType: "${payload.sourceType}"
            }){
                success
                message
            }
        }`;
        
        const body = { query };
        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }

    editLocationManual(payload: any): Observable<any> {
        const body = {
            query: EDIT_FIRM_LOCATION_MUTATION,
            variables: {
                user: {
                    address: payload.address,
                    city: payload.city,
                    state: payload.state,
                    firmLocation: payload.firmLocation,
                    zipCode: payload.zipCode,
                    phoneNumber: payload.phoneNumber,
                    tenantId: payload.tenantId,
                    isPrimaryAddress: payload.isPrimaryAddress,
                    isActive: payload.isActive,
                    country: payload.country,
                    firmLocationDetailsId: payload.firmLocationDetailsId,
                    isDeleted: payload.isDeleted,
                    sourceType: payload.sourceType
                }
            }
        };
        
        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    updateLocation(query: any, payload: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                model: payload,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    addAttorney(query: any, payload: any): Observable<any> {
        const body = {
            query: query,
            variables: {
                model: payload,
            },
        };
        return this.http.post(this.apiUrl, body, {
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId, Authorization: this.authToken
            },
        }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    updateAttorney(query: any, payload: any, matterData: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                model: payload,
                matterData: matterData,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    getAllSites(query: any): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
        };
        return this.http.post<any>(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    getJudgeMatters(query: any, id: string): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                judgeid: id,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    getAttorneyMatters(query: any, id: string): Observable<any> {
        this.refreshHeaders();
        const body = {
            query: query,
            variables: {
                attorneyId: id,
            },
        };
        return this.http.post(this.apiUrl, body, { headers: this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    getAttorneys(query: any): Observable<any> {
        const body = {
            query: query,
        };
        return this.http.post<any>(this.apiUrl, body, { ...this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    getCourtMatters(query: any, id: string): Observable<any> {
        const body = {
            query: query,
            variables: {
                courtid: id,
            },
        };
        return this.http.post(this.apiUrl, body, { ...this.header }).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }
    setHeaders() {
        this.tenantId = this.apiService.ConfigurationModel.tenantId;
        this.authToken = `Bearer ${this.apiService.ConfigurationModel.token}`;
        this.apiUrl = this.apiService.ConfigurationModel.apiGateWayUrl;
        this.header = new HttpHeaders({
            'Content-Type': 'application/json',
            tenantId: this.tenantId,
            Authorization: this.authToken,
        });
    }
    setLoading(isLoading: boolean) {
        // Implement loading state management here
    }

}
