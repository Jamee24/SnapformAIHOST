import { ActionReducerMap } from '@ngrx/store';
import { AppState } from './app.state';
import { matterReducer } from './matter/matter.reducer';

/**
 * Root Reducers Map
 * Maps each feature state key to its corresponding reducer
 */
export const rootReducers: ActionReducerMap<AppState> = {
  matter: matterReducer,
};

// Re-export AppState for convenience
export { AppState } from './app.state';
