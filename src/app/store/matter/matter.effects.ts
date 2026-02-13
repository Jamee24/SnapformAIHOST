import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import * as MatterActions from './matter.actions';
import { matter } from 'modules/models/matter';
import { ProbateService } from 'modules/matter/src/lib/services/probate.service';
import { CurrentUserService } from 'src/services/current-user.service';

/**
 * Matter Effects
 * Handles side effects (async operations) for matter actions
 */
@Injectable()
export class MatterEffects {
  
  loadMatters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MatterActions.loadMatters),
      switchMap(() => {
        // Get current tenantId from CurrentUserService
        const currentTenantId = this.currentUserService.currentUser.tenantId || '';
        
        return this.probateService.fetchMatters().pipe(
          map((matters: matter[]) => 
            MatterActions.loadMattersSuccess({ 
              matters, 
              tenantId: currentTenantId // Pass tenantId to action
            })
          ),
          catchError((error) => {
            console.error('Failed to load matters:', error);
            return of(MatterActions.loadMattersFailure({ 
              error: error.message || 'Failed to fetch matters' 
            }));
          })
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly probateService: ProbateService,
    private readonly currentUserService: CurrentUserService
  ) {}
}

