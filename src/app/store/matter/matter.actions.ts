import { createAction, props } from '@ngrx/store';
import { matter } from '../../../../modules/models/matter';

/**
 * Matter Actions
 * Defines all actions related to the Matter feature
 */

// Load Matters (trigger)
export const loadMatters = createAction(
  '[Matter] Load Matters'
);

// Load Matters Success
export const loadMattersSuccess = createAction(
  '[Matter] Load Matters Success',
  props<{ matters: matter[]; tenantId: string }>()
);

// Load Matters Failure
export const loadMattersFailure = createAction(
  '[Matter] Load Matters Failure',
  props<{ error: string }>()
);

// Create Matter Success
export const createMatterSuccess = createAction(
  '[Matter] Create Matter Success',
  props<{ matter: matter }>()
);

// Update Matter Success
export const updateMatterSuccess = createAction(
  '[Matter] Update Matter Success',
  props<{ matter: matter }>()
);

// Delete Matter Success
export const deleteMatterSuccess = createAction(
  '[Matter] Delete Matter Success',
  props<{ id: string }>()
);

// Clear Matters
export const clearMatters = createAction(
  '[Matter] Clear Matters'
);
