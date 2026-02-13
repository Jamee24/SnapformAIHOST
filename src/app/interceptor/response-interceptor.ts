/* eslint-disable @nx/enforce-module-boundaries */
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { catchError } from 'rxjs/operators';
import { Router } from "@angular/router";
@Injectable()
export class ResponseInterceptor implements HttpInterceptor {

  constructor(private _router: Router,) { }

  public intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

      if (req.url.includes("config/")) {
          return next.handle(req);
      }

      if (req.url.includes("remoteEntry.js")) {
          return next.handle(req);
      }
      if (req.url.includes("https://kings-probate-2.s3")) {
          return next.handle(req);
      }

      if (req.url.includes("https://kings-probate-prod.s3.amazonaws.com")) {
          return next.handle(req);
      }

      if (req.url.includes("https://graph.microsoft.com/v1.0/me")
      || this._router.url.includes("https://graph.microsoft.com/v1.0/me")) {
      return next.handle(req);
    }

    return next.handle(req).pipe(
      catchError(error => {
        if (error instanceof HttpErrorResponse) {

          if ((error.status == 401 || error.status == 403)) {
            this._router.navigateByUrl("/unauthorized");
          }
        }
        throw error;
      }));
  }
}
