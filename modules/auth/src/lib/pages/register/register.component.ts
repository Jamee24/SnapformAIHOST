import { Component, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SignupFormComponent } from '../../components/signup-form/signup-form.component';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FooterComponent, AuthLeftScreenComponent } from '@kingprobate/modules/shared/ui';
import { Subject } from 'rxjs';
import {  MsalService } from '@azure/msal-angular';
import { ApiService } from 'src/services/apiService.service';
import { AuthStrategyService } from 'src/services/auth-strategy.service';

@Component({
  selector: 'lib-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SignupFormComponent,
    RouterModule,
    FooterComponent,
    AuthLeftScreenComponent
    
  ],
})
export class RegisterComponent implements OnInit, OnDestroy {
  isLoading = false;
  errorMessage = '';
  isSignUpWithEmail = false;
  private readonly destroying$ = new Subject<void>();
  constructor(
    private msalService: MsalService,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private authStrategy: AuthStrategyService
  ) { }
  ngOnInit(): void {
    // Ensure loading is stopped immediately to prevent blocking
    this.apiService.setLoading(false);
    
    // Clear any existing auth state to prevent auto-login
    localStorage.removeItem('token');
    localStorage.removeItem('isTokenSet');
    localStorage.removeItem('manualLogin');
    
    // Handle query parameters for registration flow
    this.route.queryParams.subscribe(params => {
      if (params['isSignUpWithEmail'] || params['inviteId']) {
        this.isSignUpWithEmail = true;
      }
    });
  }
  ngOnDestroy(): void {
    this.destroying$.next();
    this.destroying$.complete();
  }
  public onSignUpWithEmail() {
    this.isSignUpWithEmail = true;
    this.errorMessage = '';
  }



}
