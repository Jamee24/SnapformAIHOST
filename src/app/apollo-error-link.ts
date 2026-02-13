import { onError } from '@apollo/client/link/error';
import { GlobalErrorService } from '../services/global-error.service';
import { ApiService } from '../services/apiService.service';

export function createApolloErrorLink(errorService: GlobalErrorService, apiService: ApiService) {
  return onError(({ networkError, graphQLErrors }) => {
    console.log('Apollo Error Link: Network Error:', networkError);
    
    if (networkError && 'status' in networkError) {
      if (networkError.status === 500) {
        apiService.setLoading(false);
        // Wait briefly to see if toaster appears, then show modal if no toaster
        setTimeout(() => {
          const toasterExists = document.querySelector('.toast, .toastr, [class*="toast"]');
          if (!toasterExists) {
            errorService.showError('Something went wrong. Please try again.');
          }
        }, 100);
      }
      
      if (networkError.status === 400) {
        console.log('Apollo: 400 error caught');
        apiService.setLoading(false);
        setTimeout(() => {
          const toasterExists = document.querySelector('.toast, .toastr, [class*="toast"]');
          if (!toasterExists) {
            errorService.showError('Bad request. Please check your input.');
          }
        }, 100);
      }
    }
    
    if (graphQLErrors) {
      graphQLErrors.forEach(({ message }) => {
        console.error('GraphQL error:', message);
      });
    }
  });
}