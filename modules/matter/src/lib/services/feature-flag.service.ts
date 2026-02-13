import { Injectable } from '@angular/core';
import flagsmith from 'flagsmith';
import { ApiService } from 'src/services/apiService.service';



@Injectable({
  providedIn: 'root',
})
export class FeatureFlagService {
  public apiUrl: string = '';
  private isInitialized = false;

  private initPromise: Promise<void> | null = null;

  constructor(private apiService: ApiService) {
    this.apiUrl = this.apiService.ConfigurationModel.flagFeatureId;
    this.initPromise = this.setFeatureFlagId(this.apiUrl);
  }

  isFeatureOn(featureName: string): boolean {
    if (!this.isInitialized && featureName === 'guardianship_tab') {
      return true;
    }
    return flagsmith.hasFeature(featureName);
  }

  // expose for components to await
  async waitUntilReady(): Promise<void> {
    try {
      await this.initPromise;
    } catch {
      // swallow error, you can log if you want
    }
  }

  async setFeatureFlagId(id: string): Promise<void> {
    try {
      await flagsmith.init({
        api: 'https://flagsmith.taazaahost.com/api/v1/',
        environmentID: id,
        cacheFlags: true,
        enableAnalytics: false,
      });

      this.isInitialized = true;
    } catch (error) {
      console.warn('Feature flags failed to initialize:', error);
      this.isInitialized = false;
      throw error;
    }
  }
}
