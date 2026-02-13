import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { catchError, Observable, of } from 'rxjs';
import { ApiService } from 'src/services/apiService.service';

@Injectable({
  providedIn: 'root'
})
export class AssetTransferringService {

  tenantId: string = '';
  authToken: string = '';
  private apiUrl: string = '';
  header: HttpHeaders;

  constructor(
    private http: HttpClient,
    private apiService: ApiService,
    private toastService: ToastService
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

  private removeIdsFromPayload(payload: any): any {
    const keysToClean = [
      'bankDetails', 'expectedMoneyDetails', 'investmentDetails', 
      'lifeInsurancePolicies', 'nonRentalIncomes', 'ownBusinessDetails', 
      'realEstates', 'uncashedCheckDetails', 'valuablePersonalProperties', 
      'vehicalDetails'
    ];

    if (Array.isArray(payload)) {
      return payload.map(item => this.removeIdsFromPayload(item));
    } else if (typeof payload === 'object' && payload !== null) {
      return Object.keys(payload).reduce((acc, key) => {
        if (keysToClean.includes(key) && Array.isArray(payload[key])) {
          acc[key] = payload[key].map((item: any) => {
            const { id, isSelected, ...rest } = item;
            return rest;
          });
        } else {
          acc[key] = this.removeIdsFromPayload(payload[key]);
        }
        return acc;
      }, {} as any);
    }
    return payload;
  }

  saveOpeningSurvey(query: any, payload: any): Observable<any> {
    const cleanedPayload = this.removeIdsFromPayload(payload);
    const body = {
      query: query,
      variables: {
        parameter: cleanedPayload,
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

}