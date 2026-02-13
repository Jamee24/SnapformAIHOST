import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LogoutLoaderService {
  private isLoggingOut = new BehaviorSubject<boolean>(false);
  public isLoggingOut$ = this.isLoggingOut.asObservable();

  setLoggingOut(loading: boolean): void {
    this.isLoggingOut.next(loading);
  }
}