import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, tap, catchError, finalize } from 'rxjs/operators';
import { ApiService } from '../../../../../src/services/apiService.service';
import { ALL_MATTERS_QUERY_FETCH } from '../GraphQL/queries';

/**
 * Probate Service
 * Handles probate matter-related API calls
 * Used by NgRx effects for fetching matters
 */
@Injectable({
  providedIn: 'root'
})
export class ProbateService {

  constructor(
    private readonly apiService: ApiService,
    private readonly http: HttpClient
  ) {}

  /**
   * Fetches matters from API and returns as Observable
   * Uses Angular HttpClient following best practices
   */
  public fetchMatters(): Observable<any[]> {
    const apiUrl = this.apiService.ConfigurationModel?.apiGateWayUrl;
    
    if (!apiUrl) {
      return throwError(() => new Error('API Gateway URL is missing'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'tenantId': this.apiService.ConfigurationModel?.tenantId || '',
      'Authorization': 'Bearer ' + (this.apiService.ConfigurationModel?.token || '')
    });

    const body = {
      query: ALL_MATTERS_QUERY_FETCH
    };

    this.apiService.setLoading(true);

    return this.http.post<any>(apiUrl, body, { headers }).pipe(
      map(responseBody => {
        // Handle GraphQL errors
        if (responseBody.errors && responseBody.errors.length > 0) {
          throw new Error(responseBody.errors[0].message || 'GraphQL error occurred');
        }
        
        // Extract matters data
        return responseBody.data?.mattersList?.nodes || [];
      }),
      tap(matters => {
        console.log(`Successfully fetched ${matters.length} matters`);
      }),
      catchError(error => {
        console.error('Failed to fetch matters:', error);
        return throwError(() => error);
      }),
      finalize(() => {
        this.apiService.setLoading(false);
      })
    );
  }
}
