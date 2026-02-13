import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, catchError, tap } from 'rxjs/operators';
import { Get_MATTER_BY_ID_FETCH } from '../GraphQL/queries';
import { UPDATE_MATTER_FETCH } from '../GraphQL/mutation';
import { ApiService } from '../../../../../src/services/apiService.service';
import { MatterEditUpsertInput } from '../../../../models/matterUpsertInput';

@Injectable({
  providedIn: 'root'
})
export class MatterDetailService {
  
  private matterDetailSubject = new BehaviorSubject<any>(null);
  public matterDetail$ = this.matterDetailSubject.asObservable();

  private tenantId: string = '';
  private authToken: string = '';
  private apiUrl: string = '';
  private headers: HttpHeaders;

  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) {
    this.tenantId = this.apiService.ConfigurationModel.tenantId;
    this.authToken = `Bearer ${this.apiService.ConfigurationModel.token}`;
    this.apiUrl = this.apiService.ConfigurationModel.apiGateWayUrl;
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json',
      tenantId: this.tenantId,
      Authorization: this.authToken,
    });
  }

  // Getter to get current matter detail data
  get matterDetail(): any {
    return this.matterDetailSubject.value;
  }

  // Setter to update matter detail data
  setMatterDetail(data: any): void {
    this.matterDetailSubject.next(data);
  }

  // Method to get matter by ID using Observable approach
  getMatterById(id: string): Observable<any> {
    const body = {
      query: Get_MATTER_BY_ID_FETCH,
      variables: { id }
    };

    return this.http.post(this.apiUrl, body, { headers: this.headers }).pipe(
      map((response: any) => {
        if (response.data && response.data.mattersById) {
          return response.data.mattersById;
        }
        throw new Error('Invalid response format');
      }),
      tap((data: any) => {
        this.setMatterDetail(data);
      }),
      catchError((error: any) => {
        return throwError(error);
      })
    );
  }

  // Method to update matter using Observable approach
  updateMatter(model: MatterEditUpsertInput): Observable<any> {
    const body = {
      query: UPDATE_MATTER_FETCH,
      variables: { model }
    };

    return this.http.post(this.apiUrl, body, { headers: this.headers }).pipe(
      map((response: any) => {
        if (response.data && response.data.updateMatter) {
          return response.data.updateMatter;
        }
        throw new Error('Failed to update matter');
      }),
      catchError((error: any) => {
        return throwError(error);
      })
    );
  }

}
