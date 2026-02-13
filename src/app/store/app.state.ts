import { MatterState } from './matter/matter.reducer';

/**
 * Application State Interface
 * Defines the shape of the entire application state tree
 */
export interface AppState {
  matter: MatterState;
}
