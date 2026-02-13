import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { UPDATE_TENANT_MUTATION, UPDATE_USER_MUTATION, ADD_BULK_USER_INVITES_MUTATION, CREATE_OR_UPDATE_ATTORNEY_MUTATION, DELETE_FIRM_LOCATION_MUTATION } from 'modules/matter/src/lib/GraphQL/mutation';
import { GET_LOCATIONS, GET_USER_BY_ID, GET_USERS, ALL_ATTORNEY_QUERY, USER_COUNT_FOR_LOCATION } from 'modules/matter/src/lib/GraphQL/queries';

@Injectable({ providedIn: 'root' })
export class AccountInformationService {
    private get apiUrl(): string {
        return this.apiService.ConfigurationModel?.apiGateWayUrl || '';
        // return "https://kps-dev-user.taazaahost.com/user/";
        // return "https://kps-dev-apigateway.taazaahost.com/graphql"
    }
    constructor(
        private http: HttpClient,
        private toastService: ToastService,
        private apiService: ApiService
    ) { }
    
    private getHeaders(otpPurposeStatus?: string): HttpHeaders {
        return new HttpHeaders({
            'Content-Type': 'application/json',
            tenantId: this.apiService.ConfigurationModel?.tenantId || '',
            Authorization: `Bearer ${this.apiService.ConfigurationModel?.token || ''}`
        });
    }
    
    private getSimpleHeaders(): HttpHeaders {
        return new HttpHeaders({
            'Content-Type': 'application/json'
        });
    }
    
    getAccountDetailsById(id: string): Observable<any> {
        const body = {
            query: GET_USER_BY_ID?.loc?.source?.body,
            variables: {
                id: id
            }
        };
        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }

    getAttorneyMatters(query: any, id: string): Observable<any> {
        const body = {
            query: query,
            variables: {
                attorneyId: id,
            },
        };
        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                return of(null);
            })
        );
    }

    // ==========================
    // Update Account Information
    // ==========================
    updateAccountInformation(variables: any): Observable<any> {
        const body = {
            query: UPDATE_TENANT_MUTATION?.loc?.source?.body,
            variables
        };
        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }
    // =============================
    // Update User Details (Listing)
    // =============================
    updateUserDetails(variables: any): Observable<any> {
        const body = {
            query: UPDATE_USER_MUTATION?.loc?.source?.body,
            variables
        };
        // The interceptor will add the headers automatically.
        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Something went wrong', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }
   
    getLocations(tenantId: string | null): Observable<any> {
      const body = {
        query: GET_LOCATIONS,
        variables: {
          id: tenantId
        }
      };

      return this.http.post(this.apiUrl, body).pipe(
        catchError((error) => {
          this.toastService.error('Failed to fetch user details', 'Error');
          return of(null);
        })
      );
    }
    
    getUsers(tenantName: string | null): Observable<any> {
      const body = {
        query: GET_USERS,
        variables: {
          tenantName: tenantName
        }
      };

        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to fetch user details', 'Error');
                return of(null);
            })
        );
    }

    // ==========================
    // Invite Bulk Users
    // ==========================
    inviteBulkUsers(tenantName: string | null, invites: any[], emailId: string | null, sourceType: string): Observable<any> {
        const formattedInvites = invites.map(invite => ({
            email: invite.email,
            firstName: invite.firstName,
            lastName: invite.lastName,
            inviteId: "",
            tenantName: tenantName,
            status: "Pending",
            sourceType: sourceType
        }));

        const body = {
            query: ADD_BULK_USER_INVITES_MUTATION,
            variables: {
                input: {
                    tenantName: tenantName,
                    invites: formattedInvites,
                    userId: emailId
                }
            }
        };

        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to send invites', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }

    // ==========================
    // Create or Update Attorney
    // ==========================
    createOrUpdateAttorney(variables: any): Observable<any> {
        const body = {
            query: CREATE_OR_UPDATE_ATTORNEY_MUTATION,
            variables
        };

        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to create/update attorney', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }

    // ==========================
    // Get All Attorneys
    // ==========================
    getAllAttorneys(): Observable<any> {
        const body = {
            query: ALL_ATTORNEY_QUERY
        };

        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to fetch attorneys', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }

    // ==========================
    // Delete Firm Location
    // ==========================
    deleteFirmLocation(firmLocationDetailsId: string): Observable<any> {
        const body = {
            query: DELETE_FIRM_LOCATION_MUTATION,
            variables: {
                user: {
                    firmLocationDetailsId: firmLocationDetailsId
                }
            }
        };

        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to delete location', 'Error');
                console.log("error", error);
                return of(null);
            })
        );
    }

    getAttorneyCountForLocation(locationId: string, userId: string = ""): Observable<any> {
        const body = {
            query: USER_COUNT_FOR_LOCATION,
            variables: {
                locationId,
                userId
            }
        };
        return this.http.post(this.apiUrl, body).pipe(
            catchError((error) => {
                this.toastService.error('Failed to fetch attorney count for location', 'Error');
                return of(null);
            })
        );
    }
}