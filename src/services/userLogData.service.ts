import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiService } from './apiService.service';
import { CurrentUserService } from './current-user.service';
import {
  TenantUserLogsEditUpsertInput,
  TenantUsersLogsUpsertInput,
} from '../../modules/models/matter';


@Injectable({
  providedIn: 'root'
})
export class UserLogDataService {
  private userLogData: any = {};
  private readonly ipInfoUrl = 'https://ipinfo.io/?token=0aa8df1021ce71';
  private readonly CREATE_USER_SESSION = `
    mutation createUserSession($user: UserSessionViewModelInput!) {
      createUserSession(user: $user) {
        success
        message
      }
    }
  `;

  constructor(
    private readonly http: HttpClient,
    private readonly apiService: ApiService,
    private readonly currentUserService: CurrentUserService
  ) {}

  // Get location data from IP info API
  async getLocationData(): Promise<string> {
    return new Promise((resolve) => {
      fetch(this.ipInfoUrl)
        .then(response => response.json())
        .then((data: any) => {
          const location = data.region + ', ' + data.city + ', ' + data.country + ', ' + data.postal;
          resolve(location);
        })
        .catch(() => {
          resolve('');
        });
    });
  }

  // Main method to log current user session data
  setUserLogData(): void {
    const emailId    = this.currentUserService.getProperty('email');
    const userName   = this.currentUserService.getProperty('name');
    const tenantId   = this.currentUserService.getProperty('tenantId');
    const tenantName = this.currentUserService.getProperty('tenantName');
    if (emailId && userName && tenantId && tenantName) {
      this.createUserLogDataModel(emailId, userName, tenantId, tenantName);
      this.getBrowserInfo();
      this.getTimeZone();
      this.getOS();
      this.getIPAddress();
    }
  }
  private createUserLogDataModel(emailId: string, userName: string, tenantId: string, tenantName: string): void {
    this.userLogData = {
      loginEmail: emailId,
      loginUserName: userName,
      tenantId: tenantId,
      tenantName: tenantName,
      logInDate: new Date().toLocaleString(),
      lastLoginDate: new Date().toLocaleString(),
      loginFrom: 'Web',
      sessionDuration: '',
      phoneVersion: ''
    };

    // Store in CurrentUserService localStorage
    this.currentUserService.setProperty('userLogData', this.userLogData);
  }
  private async createUserSession(): Promise<void> {
    if (!this.apiService.ConfigurationModel?.apiGateWayUrl) {
      return;
    }

    await fetch(this.apiService.ConfigurationModel.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: this.apiService.ConfigurationModel.tenantId,
        Authorization: 'Bearer ' + this.apiService.ConfigurationModel.token,
      },
      body: JSON.stringify({
        query: this.CREATE_USER_SESSION,
        variables: {
          user: this.userLogData,
        },
      }),
    });
  }
  // =================
  // Helping methods
  // =================
  private getOS(): void {
    let os = 'Unknown';
    const userAgent = navigator.userAgent;
    if (userAgent.indexOf('Win') !== -1) {
      os = 'Windows';
    } else if (userAgent.indexOf('Mac') !== -1) {
      os = 'MacOS';
    } else if (userAgent.indexOf('X11') !== -1) {
      os = 'UNIX';
    } else if (userAgent.indexOf('Linux') !== -1) {
      os = 'Linux';
    } else if (userAgent.indexOf('Android') !== -1) {
      os = 'Android';
    } else if (userAgent.indexOf('like Mac') !== -1) {
      os = 'iOS';
    }
    this.userLogData.os = os;
  }
  private getTimeZone(): void {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    this.userLogData.timeZone = timezone;
  }
  private getBrowserInfo(): void {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let version = 'Unknown';

    if (userAgent.includes('Chrome')) {
      browserName = 'Google Chrome';
      version = userAgent.split('Chrome/')[1].split(' ')[0];
    } else if (userAgent.includes('Firefox')) {
      browserName = 'Mozilla Firefox';
      version = userAgent.split('Firefox/')[1];
    } else if (userAgent.includes('Safari')) {
      browserName = 'Safari';
      version = userAgent.split('Version/')[1].split(' ')[0];
    } else if (userAgent.includes('Edge')) {
      browserName = 'Microsoft Edge';
      version = userAgent.split('Edge/')[1];
    } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
      browserName = 'Internet Explorer';
      version = userAgent.split('MSIE ')[1].split(';')[0];
    }

    this.userLogData.browser = browserName;
    this.userLogData.browserVersion = version;
  }
  private getIPAddress(): void {
    this.http.get(this.ipInfoUrl).subscribe({
      next: (response: any) => {
        this.userLogData.ipAddress = response.ip;
        this.userLogData.location = '{ ' + response.loc + ' }';
        this.userLogData.address =
          response.region +
          ' , ' +
          response.city +
          ' , ' +
          response.country +
          ' , ' +
          response.postal;

        // Store updated data in localStorage
        this.currentUserService.setProperty('userLogData', this.userLogData);
        this.createUserSession();
      },
      error: () => {
        this.userLogData.ipAddress = '';
        this.userLogData.location = '';
        this.userLogData.address = '';
        
        // Store updated data in localStorage
        this.currentUserService.setProperty('userLogData', this.userLogData);
        this.createUserSession();
      },
    });
  }

  
}