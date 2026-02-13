import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidatorFn,
  ValidationErrors,
} from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { DropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { CurrentUserService } from 'src/services/current-user.service';
import { passwordValidator } from 'src/app/shared/validators/password-validator';

/**
 * Custom validator to check if two form controls have the same value.
 * Used here for newPassword and confirmPassword.
 */
export const passwordMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const newPassword = control.get('newPassword');
  const confirmPassword = control.get('confirmPassword');

  if (!newPassword || !confirmPassword) {
    return null; // Controls not found
  }

  // Set error on the parent group if passwords don't match, and the user has touched the fields
  if (newPassword.value !== confirmPassword.value && confirmPassword.dirty) {
    return { mismatch: true };
  }

  // Clear the error from the confirmPassword control when the match is restored
  return null;
};

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconsComponent,
    DropdownComponent, // Imported just to match the previous component's imports
  ],
})
export class ChangePasswordComponent implements OnInit {
  @Output() passwordUpdated = new EventEmitter<any>();
  @Output() cancelled = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  changePasswordForm!: FormGroup;
  isLoading = false;
  isUpdating = false;

  // Placeholder for toggling password visibility (not visible in the image but good practice)
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private currentUserService: CurrentUserService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  /**
   * Initializes the form with password fields and validators.
   */
  initForm(): void {
    this.changePasswordForm = this.fb.group(
      {
        currentPassword: ['', Validators.required],
        newPassword: [
          '',
          [
            Validators.required,
            passwordValidator()
          ]
        ],
        confirmPassword: ['', Validators.required],
      },
      {
        // Apply the custom validator to the FormGroup
        validators: passwordMatchValidator,
      }
    );
  }

  /**
   * Handles form submission.
   * Emits the updated password data if the form is valid.
   */
  onUpdatePassword(): void {
    // Manually trigger password match check and mark confirmPassword as touched
    if (this.changePasswordForm.get('newPassword')?.value !== this.changePasswordForm.get('confirmPassword')?.value) {
      this.changePasswordForm.get('confirmPassword')?.setErrors({ mismatch: true });
    } else {
      this.changePasswordForm.get('confirmPassword')?.setErrors(null);
    }

    if (this.changePasswordForm.valid) {
      this.isUpdating = true;
      const { newPassword, currentPassword } = this.changePasswordForm.value;
      const profileModel = {
        emailId: localStorage.getItem('emailId') || '',
        password: newPassword,
        tenantName: localStorage.getItem('tenantName') || '',
        userId: localStorage.getItem('userId') || '',
        currentPassword: currentPassword
      };

      this.currentUserService.changePassword(profileModel).subscribe({
        next: (response: any) => {
          if (response?.data?.changePassword?.success) {
            this.toastService.success('Password changed successfully');
            this.passwordUpdated.emit({ newPassword });
            this.closed.emit();
          } else {
            // Show error under current password field
            this.changePasswordForm.get('currentPassword')?.setErrors({ 
              serverError: response?.data?.changePassword?.message || 'Error changing password' 
            });
          }
          this.isUpdating = false;
        },
        error: (error: any) => {
          this.changePasswordForm.get('currentPassword')?.setErrors({ 
            serverError: 'Error changing password' 
          });
          this.isUpdating = false;
        }
      });
    } else {
      this.changePasswordForm.markAllAsTouched();
    }
  }



  /**
 * Closes the modal when the overlay (backdrop) is clicked.
 * @param event The click event.
 */
  onOverlayClick(event: MouseEvent): void {
    // Check if the click event target is the host element itself (the modal background)
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  /**
   * Emits the 'cancelled' event and closes the dialog.
   */
  onCancel(): void {
    this.cancelled.emit();
  }

  /**
   * Closes the modal and emits the 'closed' event.
   */
  closeModal(): void {
    this.closed.emit();
  }
}