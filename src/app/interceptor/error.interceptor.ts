import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, delay } from 'rxjs/operators';
import { GlobalErrorService } from 'src/services/global-error.service';
import { ApiService } from 'src/services/apiService.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private readonly errorService: GlobalErrorService, private readonly apiService: ApiService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle both REST API and GraphQL errors
        if (error.status === 500) {
          this.apiService.setLoading(false);
          
          // Wait briefly to see if toaster appears, then show modal if no toaster
          setTimeout(() => {
            const toasterExists = document.querySelector('.toast, .toastr, [class*="toast"]');
            if (!toasterExists) {
              this.errorService.showError('Something went wrong. Please try again.');
            }
          }, 100);
        }
        
        if (error.status === 400) {
          this.apiService.setLoading(false);
          // For GraphQL 400 errors, also check for toaster and show modal if needed
          if (req.url.includes('/graphql')) {
            console.log('GraphQL 400 error detected');
            setTimeout(() => {
              const toasterExists = document.querySelector('.toast, .toastr, [class*="toast"]');
              if (!toasterExists) {
                this.errorService.showError('Bad request. Please check your input.');
              }
            }, 100);
          }
        }
        
        return throwError(() => error);
      })
    );
  }
}
