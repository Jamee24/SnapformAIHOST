import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MatterState } from './matter.reducer';

/**
 * Matter Selectors
 * Provides strongly-typed selectors for accessing matter state
 */

// Feature selector
export const selectMatterState = createFeatureSelector<MatterState>('matter');

// Select matters (tenant-agnostic - returns all cached matters)
export const selectMatters = createSelector(
  selectMatterState,
  (state: MatterState) => state.matters
);

// Select stored tenantId
export const selectMatterTenantId = createSelector(
  selectMatterState,
  (state: MatterState) => state.tenantId
);

/**
 * Tenant-aware selector that returns matters only if they belong to the current tenant
 * Returns empty array if tenantId mismatch detected (forces refetch)
 * @param currentTenantId - The tenantId of the currently logged-in user
 */
export const selectMattersForTenant = (currentTenantId: string | undefined) => createSelector(
  selectMatterState,
  (state: MatterState) => {
    // If no current tenant or no stored tenant, return empty to trigger fetch
    if (!currentTenantId || !state.tenantId) {
      return [];
    }
    // If tenantIds match, return cached matters
    if (state.tenantId === currentTenantId) {
      return state.matters;
    }
    // Tenant mismatch - return empty to trigger fetch
    return [];
  }
);
