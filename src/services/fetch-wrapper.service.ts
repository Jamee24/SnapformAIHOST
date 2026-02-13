import { Injectable } from '@angular/core';
import { GlobalErrorService } from './global-error.service';

@Injectable({
  providedIn: 'root'
})
export class FetchWrapperService {
  constructor(private readonly globalErrorService: GlobalErrorService) {}

  async fetch(url: string, options?: RequestInit): Promise<Response> {
    const response = await fetch(url, options);
    
    if (response.status === 500) {
      this.globalErrorService.showError('Something went wrong. Please try again.');
    }
    
    return response;
  }
}