import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { BehaviorSubject, catchError, Observable, of } from 'rxjs';
import { ApiService } from 'src/services/apiService.service';

@Injectable({
  providedIn: 'root'
})
export class GuardianshipService {

  tenantId: string = '';
  authToken: string = '';
  private apiUrl: string = '';
  header: HttpHeaders;
  private guardianshipDataSource = new BehaviorSubject<any>(null);
  guardianshipData$ = this.guardianshipDataSource.asObservable();

  constructor(
    private http: HttpClient,
    private toastService: ToastService,
    private apiService: ApiService
  ) {
    this.tenantId = this.apiService.ConfigurationModel.tenantId;
    this.authToken = `Bearer ${this.apiService.ConfigurationModel.token}`;
    this.apiUrl = this.apiService.ConfigurationModel.apiGateWayUrl;
    this.header = new HttpHeaders({
      'Content-Type': 'application/json',
      tenantId: this.tenantId,
      Authorization: this.authToken,
    });
  }

  setGuardianshipData(data: any) {
    this.guardianshipDataSource.next(data);
  }

  getGuardianshipData() {
    return this.guardianshipDataSource.value;
  }

  getMatters(query: any): Observable<any> {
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

  addGuardianship(query: any, payload: any): Observable<any> {
    const body = {
      query: query,
      variables: {
        input: payload,
      },
    };
    return this.http.post(this.apiUrl, body, { ...this.header }).pipe(
      catchError((error) => {
        this.toastService.error('Something went wrong', 'Error');
        return of(null);
      })
    );
  }

  updateGuardianship(query: any, payload: any): Observable<any> {
    const body = {
      query: query,
      variables: {
        input: payload,
      },
    };
    return this.http.post(this.apiUrl, body, { ...this.header }).pipe(
      catchError((error) => {
        this.toastService.error('Something went wrong', 'Error');
        return of(null);
      })
    );
  }

  getGuardianshipById(query: any, id: string | null): Observable<any> {
    const body = {
      query: query,
      variables: {
        id: id,
        tenantId: this.tenantId
      },
    };
    return this.http.post(this.apiUrl, body, { ...this.header }).pipe(
      catchError((error) => {
        this.toastService.error('Something went wrong', 'Error');
        return of(null);
      })
    );
  }

}
