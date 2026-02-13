import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject, interval } from 'rxjs';
import { ILegalFormFilter, IMatterFilter } from '../interfaces/matter';
import { ApiService } from '../../../../../src/services/apiService.service';
import { CurrentUserService } from '../../../../../src/services/current-user.service';
import { ALL_MATTERS_QUERY_FETCH, GET_GUARDIANSHIP_FETCH, GetRecipientListForSignature, DOWNLOAD_FILE_FROM_SIGNWELL, GET_SIGNED_FORM_LISTING, VIEW_FILE_FROM_SIGNWELL, DOCUMENT_HISTORY_LIST } from '../GraphQL/queries';
import { SEND_ESIGN_INVITATION_MUTATION, RESEND_ESIGN_INVITATION_MUTATION, cancelFileToOpenSign, SELF_SIGN_MUTATION } from '../GraphQL/mutation';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MatterService {

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private sharedMatterData$ = new Subject<any>();
    private sharedFilters$ = new Subject<IMatterFilter>();
    private sharedLegalFormFilters$ = new Subject<ILegalFormFilter>()

  // Matter counts with localStorage integration
  private probateMattersCount$ = new BehaviorSubject<number>(this.getProbateMattersFromStorage());
  private guardianshipMattersCount$ = new BehaviorSubject<number>(this.getGuardianshipMattersFromStorage());

  // Data caching
  private probateMattersData: any[] = [];
  private guardianshipMattersData: any[] = [];
  private isDataLoaded = false;
  private refreshTimer: any;

  constructor(private _apiService: ApiService, private http: HttpClient, private currentUserService: CurrentUserService) {
    this.startAutoRefresh();
  }

  // constructor() { }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public setMatterListingData(data: any): void {
    this.sharedMatterData$.next(data);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public getMatterListingData(): Observable<any> {
    return this.sharedMatterData$.asObservable();
  }

  public setMatterFilter(data: IMatterFilter): void {
    this.sharedFilters$.next(data);
    }

    public setLegalFormFilter(data: ILegalFormFilter): void {
        this.sharedLegalFormFilters$.next(data);
    }
  public getMatterFilter(): Observable<IMatterFilter> {
      return this.sharedFilters$.asObservable();
    }

    public getLegalFormFilter(): Observable<ILegalFormFilter> {
        return this.sharedLegalFormFilters$.asObservable();
    }

  // Matter count methods
  public setProbateMattersCount(count: number): void {
    localStorage.setItem('probateMatters', count.toString());
    this.probateMattersCount$.next(count);
  }

  public setGuardianshipMattersCount(count: number): void {
    localStorage.setItem('guardianshipMatters', count.toString());
    this.guardianshipMattersCount$.next(count);
  }

  public getProbateMattersCount(): Observable<number> {
    return this.probateMattersCount$.asObservable();
  }

  public getGuardianshipMattersCount(): Observable<number> {
    return this.guardianshipMattersCount$.asObservable();
  }

  private getProbateMattersFromStorage(): number {
    const stored = localStorage.getItem('probateMatters');
    return stored ? parseInt(stored, 10) : 0;
  }

  private getGuardianshipMattersFromStorage(): number {
    const stored = localStorage.getItem('guardianshipMatters');
    return stored ? parseInt(stored, 10) : 0;
  }

  // Initialize all matter data on app startup
  public async initializeAllData(): Promise<void> {
    if (this.isDataLoaded) return;
    
    // Reset counts to 0 before loading new data
    this.setProbateMattersCount(0);
    this.setGuardianshipMattersCount(0);
    
    try {
      await Promise.all([
        this.loadProbateData(),
        // this.loadGuardianshipData()
      ]);
      this.isDataLoaded = true;
    } catch (error) {
      console.error('Failed to initialize matter data:', error);
    }
  }

  private async loadProbateData(): Promise<void> {
    try {
      const apiUrl = this._apiService.ConfigurationModel?.apiGateWayUrl;
      if (!apiUrl) return;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          tenantId: this._apiService.ConfigurationModel?.tenantId || '',
          Authorization: "Bearer " + (this._apiService.ConfigurationModel?.token || '')
        },
        body: JSON.stringify({ query: ALL_MATTERS_QUERY_FETCH })
      });

      if (response.ok) {
        const responseBody = await response.json();
        this.probateMattersData = responseBody.data?.mattersList?.nodes || [];
        this.setProbateMattersCount(this.probateMattersData.length);
        // console.log('Probate data refreshed from network:', this.probateMattersData.length);
      }
    } catch (error) {
      console.error('Failed to load probate data:', error);
    }
  }

  private async loadGuardianshipData(): Promise<void> {
    try {
      const apiUrl = this._apiService.ConfigurationModel?.apiGateWayUrl;
      if (!apiUrl) return;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          tenantId: this._apiService.ConfigurationModel?.tenantId || '',
          Authorization: "Bearer " + (this._apiService.ConfigurationModel?.token || '')
        },
        body: JSON.stringify({ query: GET_GUARDIANSHIP_FETCH })
      });

      if (response.ok) {
        const responseBody = await response.json();
        this.guardianshipMattersData = responseBody.data?.guardianshipList?.nodes || [];
        this.setGuardianshipMattersCount(this.guardianshipMattersData.length);
        // console.log('Guardianship data refreshed from network:', this.guardianshipMattersData.length);
      }
    } catch (error) {
      console.error('Failed to load guardianship data:', error);
    }
  }

  // Get cached data methods
  public getProbateMattersData(): any[] {
    return this.probateMattersData;
  }

  public getGuardianshipMattersData(): any[] {
    return this.guardianshipMattersData;
  }

  // Get fresh data observables for components to subscribe to updates
  public getProbateDataUpdates(): Observable<any[]> {
    return new Observable(observer => {
      observer.next(this.probateMattersData);
      // Re-emit when data changes
      const interval = setInterval(() => {
        observer.next(this.probateMattersData);
      }, 1000);
      return () => clearInterval(interval);
    });
  }

  public getGuardianshipDataUpdates(): Observable<any[]> {
    return new Observable(observer => {
      observer.next(this.guardianshipMattersData);
      // Re-emit when data changes
      const interval = setInterval(() => {
        observer.next(this.guardianshipMattersData);
      }, 1000);
      return () => clearInterval(interval);
    });
  }

  // Force refresh data (for route changes)
  public async refreshAllData(): Promise<void> {
    this.isDataLoaded = false;
    await this.initializeAllData();
  }

  // Clear all data and counts (for logout)
  public clearAllData(): void {
    this.probateMattersData = [];
    this.guardianshipMattersData = [];
    this.isDataLoaded = false;
    localStorage.removeItem('probateMatters');
    localStorage.removeItem('guardianshipMatters');
    this.probateMattersCount$.next(0);
    this.guardianshipMattersCount$.next(0);
  }

  // Force refresh from network (after add/update operations)
  public async forceNetworkRefresh(): Promise<void> {
    this.isDataLoaded = false;
    await this.initializeAllData();
  }

  // Auto refresh every 3 minutes
  private startAutoRefresh(): void {
    this.refreshTimer = interval(3 * 60 * 1000).subscribe(() => {
      this.refreshAllData();
    });
  }

  // Stop auto refresh (cleanup)
  public stopAutoRefresh(): void {
    if (this.refreshTimer) {
      this.refreshTimer.unsubscribe();
    }
  }
  // Get E-Signed Forms
  public getESignedForms(matterId: string): Observable<any> {
    const body = {
      query: GET_SIGNED_FORM_LISTING,
      variables: {
        input: {
          clientId: this.currentUserService.getCurrentUser()?.userId,
          tenantId: this._apiService.ConfigurationModel.tenantId,
          matterId: matterId,
          fileId: "sdsd"
        }
      }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('E-Sign forms error:', error);
        return of({ data: { fileUploadListV2: { signWellFileUploadInfoList: [] } } });
      })
    );
  }
  // Get Recipient List for E-Sign
  public getRecipientListForSignature(formNumber: string, matterId: string, tenantId: string): Observable<any> {
    const body = {
      query: GetRecipientListForSignature,
      variables: {
        input: {
          formNumber: formNumber,
          matterId: matterId,
          tenantId: tenantId
        }
      }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('Recipient list error:', error);
        return of({ error: error });
      })
    );
  }
  // Send E-Sign Invitation
  public sendESignInvitation(eSignPayload: any): Observable<any> {
    const body = {
      query: SEND_ESIGN_INVITATION_MUTATION,
      variables: { input: eSignPayload }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('E-Sign invitation error:', error);
        return of({ error: error });
      })
    );
  }
  // Download signed file from SignWell
  public downloadSignedFile(fileList:any, clientId: string | any, tenantId: string | any, matterId: string, fileId: string = "sds"): Observable<any> {
    const body = {
      query: DOWNLOAD_FILE_FROM_SIGNWELL,
      variables: {
        input: {
          fileList:fileList,
          fileId: fileId,
          clientId: clientId,
          matterId: matterId,
          tenantId: tenantId
        }
      }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('Download file error:', error);
        return of({ error: error });
      })
    );
  }
  // Resend E-Sign Form
  public resendESignForm(documentId: string, userEmail: string): Observable<any> {
    const body = {
      query: RESEND_ESIGN_INVITATION_MUTATION,
      variables: {
        input: {
          documentId: documentId,
          recipients: [userEmail]
        }
      }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('Resend E-Sign error:', error);
        return of({ error: error });
      })
    );
  }
  // View file from SignWell (Link Preview)
  public viewFileFromSignWell(clientId: string, tenantId: string, matterId: string, fileId: string, fileList: string[]): Observable<any> {
    const body = {
      query: VIEW_FILE_FROM_SIGNWELL,
      variables: {
        input: {
          clientId: clientId,
          tenantId: tenantId,
          matterId: matterId,
          fileId: fileId,
          fileList: fileList,
        }
      }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('View file error:', error);
        return of({ error: error });
      })
    );
  }
  public cancelFileToOpenSign(input: any): Observable<any> {
    const body = {
      query: cancelFileToOpenSign,
      variables: { input: input }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('Cancel file error:', error);
        return of({ error: error });
      })
    );
  }

   // Send Self E-Sign 
  public OpenSelfSignPopup(eSignPayload: any): Observable<any> {
    const body = {
      query: SELF_SIGN_MUTATION,
      variables: { input: eSignPayload }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('E-Sign invitation error:', error);
        return of({ error: error });
      })
    );
  }

  // Get Document History
  public getDocumentHistory(documentId: string): Observable<any> {
    const body = {
      query: DOCUMENT_HISTORY_LIST,
      variables: { documentId: documentId }
    };

    return this.http.post(this._apiService.ConfigurationModel?.apiGateWayUrl || '', body).pipe(
      catchError((error) => {
        console.error('Document history error:', error);
        return of({ error: error });
      })
    );
  }
}