import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SignupDataService {
  private sessionStorageKey = 'userDetails';
  private firmDetailsKey = 'firmDetails';

  constructor() { }

  /**
   * Stores user details in sessionStorage.
   * @param data The user data to store.
   */
  setDetails(data: any): void {
    try {
      sessionStorage.setItem(this.sessionStorageKey, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving to sessionStorage', e);
    }
  }

  /**
   * Retrieves the stored user details from sessionStorage.
   * @returns The stored user data or null if not found.
   */
  getDetails(): any {
    try {
      const data = sessionStorage.getItem(this.sessionStorageKey);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error retrieving from sessionStorage', e);
      return null;
    }
  }

  /**
   * Clears the stored user details from sessionStorage.
   */
  clearDetails(): void {
    sessionStorage.removeItem(this.sessionStorageKey);
    sessionStorage.removeItem(this.firmDetailsKey);
  }

  /**
   * Stores firm details in sessionStorage.
   * @param data The firm data to store.
   */
  setFirmDetails(data: any): void {
    try {
      sessionStorage.setItem(this.firmDetailsKey, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving firm details to sessionStorage', e);
    }
  }

  /**
   * Retrieves the stored firm details from sessionStorage.
   * @returns The stored firm data or null if not found.
   */
  getFirmDetails(): any {
    try {
      const data = sessionStorage.getItem(this.firmDetailsKey);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error retrieving firm details from sessionStorage', e);
      return null;
    }
  }
}
