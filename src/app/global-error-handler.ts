import { ErrorHandler, Injectable } from '@angular/core';
import { GlobalErrorService } from '../services/global-error.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private readonly errorService: GlobalErrorService) {}

  handleError(error: any): void {
    // Check if it's a network error with status 500
    if (error?.networkError?.status === 500 || 
        error?.error?.status === 500 ||
        (error?.message && error.message.includes('500'))) {
      this.errorService.showError('Something went wrong. Please try again.');
    }
    
    // Log the error for debugging
    console.error('Global error caught:', error);
  }
}