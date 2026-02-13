import { GlobalErrorService } from '../services/global-error.service';
import { ApiService } from '../services/apiService.service';

export function setupFetchInterceptor(errorService: GlobalErrorService, apiService: ApiService) {
  const originalFetch = window.fetch;
  
  window.fetch = async function(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const response = await originalFetch(input, init);
    
    if (response.status === 500) {
      apiService.setLoading(false);
      errorService.showError('Something went wrong. Please try again.');
    }
    
    return response;
  };
}