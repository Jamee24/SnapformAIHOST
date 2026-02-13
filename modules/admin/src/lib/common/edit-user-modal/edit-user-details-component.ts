import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { IconsComponent } from '@kingprobate/modules/icons';
import { DropdownComponent, SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { AccountInformationService } from '../../services/accountInformation.service';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { STATES } from 'modules/matter/src/lib/matters.constant';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';
import { AdminConfirmationComponent } from 'modules/matter/src/lib/admin-confirmation/admin-confirmation.component';
import { matterListBelongAttorneyFetch } from 'modules/matter/src/lib/GraphQL/queries';
import { CurrentUserService } from '../../../../../../src/services/current-user.service';

@Component({
  selector: 'app-edit-user-details',
  templateUrl: './edit-user-details.component.html',
  styleUrls: ['./edit-user-details.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconsComponent,
    DropdownComponent,
    NgxMaskDirective,
    NumericDirective,
    SearchableDropdownComponent,
    TrimInputDirective
  ],
  providers: [
    provideNgxMask()
  ],
})
export class EditUserDetailsComponent implements OnInit {
  @Input() initialUserData: any | null = null;
  @Output() updated = new EventEmitter<any>();
  @Output() cancelled = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  dataForm!: FormGroup;
  isLoading = false;
  locations: any[] = [];
  locationsObj: any[] = [];
  attorneysMatter: any[] = [];
  selectedLocation: string = '';
  states = STATES;
  isAttorneyIdRequired = false;
  matterData: any[] = [];
  allAttorneys: any[] = [];
  isAttorneyDeactivatedWithReassignment = false;

  constructor(
    private fb: FormBuilder,
    private apiService: AccountInformationService,
    private toastService: ToastService,
    public dialogRef: MatDialogRef<EditUserDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
    private currentUserService: CurrentUserService
  ) { }

  ngOnInit(): void {
    // Initialize the form with fields and validation
    this.initForm();
    console.log(this.data);
    
    const tenantId = localStorage.getItem('tenantId') || null;
    this.apiService.getLocations(tenantId).subscribe({
      next: (response) => {
        this.locationsObj = response?.data?.firmLocationByTenant || [];
        this.locations = this.locationsObj.map((loc: any) => loc.firmName);
        if (this.locations.length === 0) {
          this.toastService.info('No locations found for the tenant.', 'Info');
        }
        this.selectedLocation = this.locationsObj.find((loc: any) => loc.firmId === this.data.data?.tenantLocationId)?.firmName || '';
      },
      error: (error) => {
        console.error('HTTP Error:', error);
        this.toastService.error('An error occurred while fetching locations.', 'Error');
      }
    });
    this.getAttorneyMatter(this.data.data?.userId);
    this.getAllAttorneys();
  }

  /**
   * Initializes the form with user detail fields and validators.
   */
  initForm(): void {
    // Check if attorneyId already has a value (from existing data)
    const existingAttorneyId = this.data.data?.attorneyId || '';
    const attorneyIdValidators = existingAttorneyId ? [Validators.required, Validators.maxLength(10), Validators.minLength(5)] : [ Validators.maxLength(10), Validators.minLength(5)];
    this.isAttorneyIdRequired = this.data.data?.attorneyId ? true : false;

    this.dataForm = this.fb.group({
      firstName: [this.data.data?.firstName || '', Validators.required],
      lastName: [this.data.data?.lastName || '', Validators.required],
      userPhoneNumber: [this.data.data?.userPhoneNumber || '', [
        Validators.required,
        Validators.maxLength(14)
      ]],
      userEmail: [this.data.data?.userEmail || '', [Validators.required, Validators.email]],
      role: [this.data.data?.role || '', Validators.required],
      attorneyId: [existingAttorneyId, attorneyIdValidators],
      tenantLocationId: [this.data.data?.tenantLocationId || '', Validators.required],
      tenantLocationName: [this.data.data?.tenantLocationName || ''],
      userAddress: [this.data.data?.userAddress || ''],
      userCity: [this.data.data?.userCity || ''],
      userState: [this.data.data?.userState || 'OH'],
      userZipCode: [this.data.data?.userZipCode || '', [Validators.minLength(5)]],
      status: [this.data.data?.status || 'Active', Validators.required]
    });
  }

  /**
   * Makes attorneyId permanently required after successful save with value
   */
  private setAttorneyIdAsPermanentlyRequired(): void {
    const attorneyIdControl = this.dataForm.get('attorneyId');
    if (attorneyIdControl) {
      // Update the original data to reflect that attorneyId now has a value
      // This ensures the field remains required even if the form is re-initialized
      if (this.data.data) {
        this.data.data.attorneyId = attorneyIdControl.value;
      }
      attorneyIdControl.setValidators([Validators.required]);
      attorneyIdControl.updateValueAndValidity({ emitEvent: false });
    }
  }

  /**
 * Handles form submission.
 * Emits the updated form data to the parent component if the form is valid.
 */
  onUpdate(): void {
    if (this.dataForm.valid) {
      const formValues = this.dataForm.value;
      
      // Check if changing this user's role to "User" would leave no Admin users
      if (formValues.role === 'User') {
        const currentUserIsAdmin = this.data.data?.role === 'Admin';
        const currentLoggedInUserEmail = localStorage.getItem('userEmail'); // Get logged-in user's email
        const isEditingSelf = this.data.data?.userEmail === currentLoggedInUserEmail;
        
        // Prevent demoting other Admin users (only allow self-demotion)
        if (currentUserIsAdmin && !isEditingSelf) {
          this.toastService.error('Admin role cannot be changed!', 'Error');
          return; // Don't proceed with the API call
        }
      }
      
      // Check if trying to make an Admin user Inactive
      if (formValues.status === 'Inactive' && formValues.role === 'Admin') {
        this.toastService.error('Admin must be Active.', 'Error');
        return; // Don't proceed with the API call
      }
      
      // Check if attorneyId already exists in other users
      if (formValues.attorneyId && formValues.attorneyId.trim() !== '') {
        const currentUserEmail = this.data.data?.userEmail;
        
        if (this.data.users) {
          // Check if any other user (excluding current user) has the same attorneyId
          const duplicateAttorneyId = this.data.users.find((user: any) => 
            user.attorneyId === formValues.attorneyId && 
            user.userEmail !== currentUserEmail
          );
          
          if (duplicateAttorneyId) {
            this.toastService.error('Attorney Registration Number is already assigned to another attorney.', 'Error');
            return; // Don't proceed with the API call
          }
        }
      }
      
      this.isLoading = true;
      const variables = {
        user: {
          firstName: formValues.firstName,
          lastName: formValues.lastName,
          userPhoneNumber: formValues.userPhoneNumber,
          userEmail: formValues.userEmail,
          role: formValues.role,
          attorneyId: formValues.attorneyId,
          userAddress: formValues.userAddress,
          userCity: formValues.userCity,
          userState: formValues.userState,
          userZipCode: formValues.userZipCode,
          status: formValues.status,
          tenantLocationId: formValues.tenantLocationId,
          tenantLocationName: formValues.tenantLocationName,
          isApproved: this.data.data?.isApproved || false
        }
      };
      this.apiService.updateUserDetails(variables).subscribe({
        next: (response) => {
          this.isLoading = false;
          const result = response?.data?.updateUser;
          const errors = response?.errors;
          if (result?.success) {
            // Update CurrentUserService if editing current user
            this.updateCurrentUserIfNeeded(formValues);
            
            // Check if attorneyId has value and call createOrUpdateAttorney API
            if (formValues.attorneyId && formValues.attorneyId.trim() !== '') {
              // Make attorneyId permanently required after successful save with value
              this.setAttorneyIdAsPermanentlyRequired();
              this.handleAttorneyUpdate(formValues, result?.userId);
            } else {
              this.closeModal();
              this.toastService.success("User Details Updated Successfully!", 'Success');
            }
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

  /**
   * Handles attorney creation/update when attorneyId is provided
   * @param formValues - Form values containing user and attorney information
   */
  private handleAttorneyUpdate(formValues: any, userId: string): void {
    const attorneyModel = {
      model: {
        id: userId,
        isActive: this.dataForm.get('status')?.value === 'Active',
        isDelete: false,
        name: `${formValues.firstName} ${formValues.lastName}`,
        phoneNumber: formValues.userPhoneNumber || "",
        registrationNo: formValues.attorneyId,
        siteId: null,
        address: {
          addressType: null,
          city: formValues.userCity || "",
          country: "USA",
          isPrimary: null,
          postalOffice: null,
          state: formValues.userState || "",
          streetAddress1: formValues.userAddress || "",
          zipCode: formValues.userZipCode || "",
        }
      },
      matterData: this.matterData
    };

    this.apiService.createOrUpdateAttorney(attorneyModel).subscribe({
      next: (attorneyResponse) => {
        const attorneyResult = attorneyResponse?.data?.createOrUpdateAttorney;
        if (attorneyResult?.status === 1) {
          // Update CurrentUserService if editing current user
          this.updateCurrentUserIfNeeded(formValues);
          
          if (this.isAttorneyDeactivatedWithReassignment) {
            this.toastService.success("Attorney deactivated and active matters reassigned successfully.", 'Success');
          } else {
            this.toastService.success("User Details Updated Successfully!", 'Success');
          }
        } else {
          this.toastService.error("Failed to update User Details!", 'Error');
        }
        this.closeModal();
      },
      error: (attorneyError) => {
        console.error('Attorney API Error:', attorneyError);
        this.toastService.error("Failed to update User Details!", 'Error');
        this.closeModal();
      }
    });
  }

  // =========================
  // Helping Function
  // =========================
   onSelectDropdown(event: string, controlName:string) {
    if(controlName === 'siteName'){
      const selectedLocation = this.locationsObj.filter((loc: any) => loc.firmName === event);
      this.dataForm.get('tenantLocationId')?.setValue(selectedLocation[0]?.firmId || '');
      this.dataForm.get('tenantLocationName')?.setValue(selectedLocation[0]?.firmName || '');
    } else {
      this.dataForm.get(controlName)?.setValue(event);
    }
  }

  onSelectState(event: string) {
    this.dataForm.get('userState')?.setValue(event);
  }

  /**
   * Emits the 'cancelled' event.
   */
  onCancel(): void {
    this.cancelled.emit();
    this.dialogRef.close();
  }

  /**
  * Closes the modal and emits the 'closed' event.
  */
  closeModal(from?: string): void {
    if (from === 'fromIcon') {
      this.dialogRef.close();
      return;
    } else {
      this.dialogRef.close({ updated: true });
    }
  }

  getAttorneyMatter(id: string) {
    this.apiService.getAttorneyMatters(matterListBelongAttorneyFetch, id).subscribe({
      next: (response) => {
        if(response.data.matterListBelongAttorney) {
          const attorneysMatter = response.data.matterListBelongAttorney.matters;
          this.attorneysMatter = attorneysMatter.filter((matter: any) => matter.stageStatus !== 'Completed' && matter.status !== 'closed' );
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    })
  }

  getAllAttorneys() {
    this.apiService.getAllAttorneys().subscribe({
      next: (response) => {
        if(response?.data?.attorneyList?.nodes) {
          this.allAttorneys = response.data.attorneyList.nodes;
        } else {
          this.toastService.error('Failed to fetch attorneys', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Failed to fetch attorneys', 'Error');
        console.error('Error fetching attorneys:', error);
      }
    });
  }

  changeStatus() {
    // Check if trying to deactivate an attorney
    if(this.dataForm.get('role')?.value === 'Admin') {
      this.toastService.info("Admin user cannot be marked as 'Inactive'", 'Info');
      this.dataForm.get('status')?.setValue('Active');
      return;
    }
    if(this.data.data.attorneyId) {
      // Count active attorneys (excluding current user if they're being deactivated)
      const activeAttorneys = this.allAttorneys.filter((attorney: any) => 
        attorney.isActive && attorney.iid !== this.data.data?.userId
      );
      
      // If this is the last active attorney, prevent deactivation
      if(activeAttorneys.length === 0) {
        this.toastService.error('At least one active attorney must remain assigned to matters. Please add another attorney before deactivating this one.', 'Error');
        this.dataForm.get('status')?.setValue('Active');
        return;
      }
      
      // If attorney has active matters, show confirmation dialog
      if(this.attorneysMatter.length) {
        const dialogRef = this.dialog.open(AdminConfirmationComponent, {
          width: '900px',
          data: {
            action: 'inactive',
            data: {
              type: 'attorney',
              dataToEdit: this.data.data,
              associatedData: this.attorneysMatter,
              dependent: 'matter'
            }
          },
          disableClose: true
        });
        dialogRef.afterClosed().subscribe(response => {
          if (response.result) {
            this.matterData = response.reassignedData;
            this.isAttorneyDeactivatedWithReassignment = true;
          } else {
            this.dataForm.get('status')?.setValue('Active');
          }
        })
      } else {
        // Attorney has no active matters, can be deactivated directly
        this.dataForm.get('status')?.setValue('Inactive');
      }
    } else {
      if(this.dataForm.get('role')?.value === 'Admin') {
        this.toastService.info("Admin user cannot be marked as 'Inactive'", 'Info');
        this.dataForm.get('status')?.setValue('Active');
        return;
      }
      this.dataForm.get('status')?.setValue('Inactive');
    }
  }

  onActive() {
    this.matterData = [];
    this.isAttorneyDeactivatedWithReassignment = false;
  }

  /**
   * Updates CurrentUserService if the edited user is the current logged-in user
   */
  private updateCurrentUserIfNeeded(formValues: any): void {
    const currentUserEmail = localStorage.getItem('emailId');
    const editedUserEmail = this.data.data?.userEmail;
    
    if (currentUserEmail === editedUserEmail) {
      this.currentUserService.updateUserProfile({
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        userPhoneNumber: formValues.userPhoneNumber,
        userEmail: formValues.userEmail,
        userAddress: formValues.userAddress,
        userCity: formValues.userCity,
        userState: formValues.userState,
        userZipCode: formValues.userZipCode,
        name: `${formValues.firstName} ${formValues.lastName}`
      });
    }
  }
}