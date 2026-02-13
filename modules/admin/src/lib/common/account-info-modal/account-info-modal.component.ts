import { CurrentUserService } from './../../../../../../src/services/current-user.service';
import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { DropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { AccountInformationService } from '../../services/accountInformation.service';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';

@Component({
  selector: 'app-account-info-modal',
  templateUrl: './account-info-modal.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconsComponent,
    DropdownComponent,
    NgxMaskDirective,
    TrimInputDirective
  ],
  providers: [
    provideNgxMask()
  ],
})
export class AccountInfoModalComponent implements OnInit {
  @Input() accountData: any | null = null;
  @Output() updated = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();

  dataForm!: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private apiService: AccountInformationService,
    private toastService: ToastService,
    private currentUserService: CurrentUserService
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  /**
   * Initializes the form with fields and validation rules.
   * Uses the provided accountData to pre-fill the form if it exists.
   */
  initForm(): void {
    this.dataForm = this.fb.group({
      tenantName: [this.accountData?.tenantName || '', Validators.required],
      contactInformation: [this.accountData?.contactInformation || '', Validators.required],
      tenantEmail: [this.accountData?.tenantEmail || '', [Validators.required, Validators.email]],
      phoneNumber: [this.accountData?.phoneNumber || '', [
        Validators.required,
        Validators.maxLength(14)
      ]],
      tenantAddress: [this.accountData?.tenantAddress || '', Validators.required],
      tenantSize: [this.accountData?.tenantSize || '', Validators.required],
      tenantDomain: [this.accountData?.tenantDomain || ''],
    });
  }



  /**
   * Handles form submission.
   * Emits the updated form data to the parent component if the form is valid.
   */
  onUpdate(): void {
    if (this.dataForm.valid) {
      this.isLoading = true;
      const formValues = this.dataForm.value;
      const variables = {
        user: {
          tenantId: this.accountData?.tenantId,
          tenantName: formValues.tenantName,
          contactInformation: formValues.contactInformation,
          tenantEmail: formValues.tenantEmail,
          phoneNumber: formValues.phoneNumber,
          tenantAddress: formValues.tenantAddress,
          tenantSize: formValues.tenantSize,
          tenantDomain: formValues.tenantDomain || '',
        }
      };
      this.apiService.updateAccountInformation(variables).subscribe({
        next: (response) => {
          this.isLoading = false;
          const result = response?.data?.updateTenantUser2;
          const errors = response?.errors;
          if (result?.success) {
            this.updateLocalStorageAndUserService(formValues);
            this.updated.emit(this.dataForm.value);
            this.isLoading = false;
            this.closeModal();
            this.toastService.success("Account Information Updated Successfully!!", 'Success');
          } else if (errors && errors.length > 0) {
            const errorMessage = errors[0]?.message || 'An error occurred. Please check your connection.';
            this.toastService.error(errorMessage, 'Error');
          } else {
            this.toastService.error(result?.message || 'Failed to complete firm details. Please try again.', 'Error');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('HTTP Error:', error);
          this.toastService.error('An HTTP error occurred. Please check your connection.', 'Error');
        }
      });
    } else {
      this.dataForm.markAllAsTouched(); // Show validation errors
    }
  }


  // =========================
  // Helping Function
  // =========================
  onSelectDropdown(event: string) {
    this.dataForm.get('tenantSize')?.setValue(event);

    if (event === '' || event === 'Other (please specify)') {
      this.dataForm.get('tenantSize')?.setValidators([Validators.required]);
    } else {
      this.dataForm.get('tenantSize')?.setValidators([Validators.required]); // still required
      // If you want to add another field like "otherDetails", handle it here
    }
    this.dataForm.get('tenantSize')?.updateValueAndValidity();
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
   * Emits the 'closed' event to the parent component.
   */
  onCancel(): void {
    this.closeModal();
  }

  /**
   * Closes the modal and emits the 'closed' event.
   */
  closeModal(): void {
    this.closed.emit();
  }

  /**
   * Updates localStorage and currentUser service with new tenant information
   */
  private updateLocalStorageAndUserService(formValues: any): void {
    // Update localStorage
    if (formValues.tenantName) {
      localStorage.setItem('tenantName', formValues.tenantName);
    }
    if (formValues.tenantEmail) {
      localStorage.setItem('tenantEmail', formValues.tenantEmail);
    }
    if (formValues.phoneNumber) {
      localStorage.setItem('tenantPhoneNumber', formValues.phoneNumber);
    }
    if (formValues.tenantAddress) {
      localStorage.setItem('tenantAddress', formValues.tenantAddress);
    }
    if (formValues.tenantSize) {
      localStorage.setItem('tenantSize', formValues.tenantSize);
    }
    if (formValues.tenantDomain) {
      localStorage.setItem('tenantDomain', formValues.tenantDomain);
    }
    if (formValues.contactInformation) {
      localStorage.setItem('contactInformation', formValues.contactInformation);
    }

    // Update currentUser service
    this.currentUserService.updateUserProfile({
      tenantName: formValues.tenantName,
      tenantAddress: formValues.tenantAddress,
      userPhoneNumber: formValues.phoneNumber
    });
  }
}



