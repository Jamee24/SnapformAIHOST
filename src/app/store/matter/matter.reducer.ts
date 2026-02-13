import { createReducer, on } from '@ngrx/store';
import { matter } from '../../../../modules/models/matter';
import * as MatterActions from './matter.actions';

/**
 * Matter State Interface
 * Defines the shape of the matter feature state
 */
export interface MatterState {
  matters: matter[];
  tenantId: string | null; // Tracks which tenant's data is currently cached
}

/**
 * Initial State
 */
export const initialState: MatterState = {
  matters: [],
  tenantId: null,
};

/**
 * Matter Reducer
 * Handles all state transitions for the matter feature
 */
export const matterReducer = createReducer(
  initialState,

  // Load Matters Success - Store tenantId with matters
  on(MatterActions.loadMattersSuccess, (state, { matters, tenantId }) => ({
    ...state,
    matters,
    tenantId, // Update tenantId to reflect current tenant's data
  })),

  // Create Matter Success
  on(MatterActions.createMatterSuccess, (state, { matter }) => ({
    ...state,
    matters: [...state.matters, matter],
  })),

  // Update Matter Success
  on(MatterActions.updateMatterSuccess, (state, { matter }) => ({
    ...state,
    matters: state.matters.map(m => m.id === matter.id ? matter : m),
  })),

  // Delete Matter Success
  on(MatterActions.deleteMatterSuccess, (state, { id }) => ({
    ...state,
    matters: state.matters.filter(m => m.id !== id),
  })),

  // Clear Matters - Reset to initial state (clears tenantId too)
  on(MatterActions.clearMatters, () => initialState)
);
