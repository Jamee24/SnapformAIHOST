import { TrimInputDirective } from './../../../../auth/src/lib/dir/trimInput';
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AdminService } from '../services/admin.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { CREATE_LOCATION_FETCH, UPDATE_LOCATION_FETCH } from '../GraphQL/mutation';
import { AuthStrategyService } from 'src/services/auth-strategy.service';

@Component({
  selector: 'app-location-modal',
  standalone: true,
  imports: [ CommonModule, NgxMaskDirective, NumericDirective, ReactiveFormsModule, TrimInputDirective ],
  providers: [
    provideNgxMask()
  ],
  templateUrl: './location-modal.component.html',
  styleUrls: ['./location-modal.component.scss'],
})
export class LocationModalComponent {

  LocationForm!: FormGroup;
  submitted: boolean = false;
  prefilledData: any = {};
  locations: any = [];
  states = [
    { value: 'AK', display: 'Alaska' },
    { value: 'AL', display: 'Alabama' },
    { value: 'AR', display: 'Arkansas' },
    { value: 'AS', display: 'American Samoa' },
    { value: 'AZ', display: 'Arizona' },
    { value: 'CA', display: 'California' },
    { value: 'CO', display: 'Colorado' },
    { value: 'CT', display: 'Connecticut' },
    { value: 'DC', display: 'District of Columbia' },
    { value: 'DE', display: 'Delaware' },
    { value: 'FL', display: 'Florida' },
    { value: 'GA', display: 'Georgia' },
    { value: 'GU', display: 'Guam' },
    { value: 'HI', display: 'Hawaii' },
    { value: 'IA', display: 'Iowa' },
    { value: 'ID', display: 'Idaho' },
    { value: 'IL', display: 'Illinois' },
    { value: 'IN', display: 'Indiana' },
    { value: 'KS', display: 'Kansas' },
    { value: 'KY', display: 'Kentucky' },
    { value: 'LA', display: 'Louisiana' },
    { value: 'MA', display: 'Massachusetts' },
    { value: 'MD', display: 'Maryland' },
    { value: 'ME', display: 'Maine' },
    { value: 'MI', display: 'Michigan' },
    { value: 'MN', display: 'Minnesota' },
    { value: 'MO', display: 'Missouri' },
    { value: 'MP', display: 'Northern Mariana Islands' },
    { value: 'MS', display: 'Mississippi' },
    { value: 'MT', display: 'Montana' },
    { value: 'NC', display: 'North Carolina' },
    { value: 'ND', display: 'North Dakota' },
    { value: 'NE', display: 'Nebraska' },
    { value: 'NH', display: 'New Hampshire' },
    { value: 'NJ', display: 'New Jersey' },
    { value: 'NM', display: 'New Mexico' },
    { value: 'NV', display: 'Nevada' },
    { value: 'NY', display: 'New York' },
    { value: 'OH', display: 'Ohio' },
    { value: 'OK', display: 'Oklahoma' },
    { value: 'OR', display: 'Oregon' },
    { value: 'PA', display: 'Pennsylvania' },
    { value: 'PR', display: 'Puerto Rico' },
    { value: 'RI', display: 'Rhode Island' },
    { value: 'SC', display: 'South Carolina' },
    { value: 'SD', display: 'South Dakota' },
    { value: 'TN', display: 'Tennessee' },
    { value: 'TX', display: 'Texas' },
    { value: 'UM', display: 'United States Minor Outlying Islands' },
    { value: 'UT', display: 'Utah' },
    { value: 'VA', display: 'Virginia' },
    { value: 'VI', display: 'Virgin Islands, U.S.' },
    { value: 'VT', display: 'Vermont' },
    { value: 'WA', display: 'Washington' },
    { value: 'WI', display: 'Wisconsin' },
    { value: 'WV', display: 'West Virginia' },
    { value: 'WY', display: 'Wyoming' }
  ];
  
  constructor(
    public dialogRef: MatDialogRef<LocationModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private adminService: AdminService,
    private toastService: ToastService,
    private dialog: MatDialog,
    private authStrategy: AuthStrategyService
  ) { }

  ngOnInit(): void {
    this.locations = this.data.data.locations;
    if (this.data.action === 'edit') {
      this.prefilledData = this.data.data.dataToEdit;
      this.createForm(this.prefilledData);
    } else {
      this.createForm();
    }
  }

  createForm(prefilledData?: any) {
    this.LocationForm = new FormGroup({
      siteName: new FormControl(prefilledData?.locationName || '', [ Validators.required, Validators.maxLength(25) ]),
      phoneNumber: new FormControl(prefilledData?.phoneNumber || '', [ Validators.required, Validators.maxLength(14) ]),
      streetAddress: new FormControl(prefilledData?.address || '', Validators.required),
      city: new FormControl(prefilledData?.city || ''),
      state: new FormControl(prefilledData?.state || '', Validators.required),
      zipCode: new FormControl(prefilledData?.zipCode || '', [Validators.minLength(5)]),
      isActive: new FormControl(prefilledData?.isActive !== undefined ? prefilledData.isActive : true, Validators.required),
      isPrimary: new FormControl(prefilledData?.isPrimaryAddress || false),
      id: new FormControl(prefilledData?.firmLocationId || ''),
    });
  }

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSubmit() {
    if (this.LocationForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const trimmedName = this.LocationForm.value.siteName.trim()
    const trimmedCity = this.LocationForm.value.city?.trim()
    const trimmedStreetAddress = this.LocationForm.value.streetAddress?.trim()
    const payload: any = {
      isDeleted: false,
      ...this.LocationForm.value,
      siteName: trimmedName,
      city: trimmedCity,
      streetAddress: trimmedStreetAddress,
    };
    if(this.data.data.locations.length === 0 && !payload.isPrimary) {
      payload.isPrimary = true;
      payload.isActive = true;
    }
    if(payload.isPrimary && !payload.isActive) {
      this.toastService.warning("Primary location must be active.", 'Warning', 4000);
      return;
    }
    const isDuplicate = this.locations.some((location: any) => 
      location.siteName?.toLowerCase() === payload.siteName.toLowerCase() && (this.data.action === 'edit' ? location.iid !== this.data.data.dataToEdit.iid : true) // Exclude current court if editing
    );
    if (isDuplicate) {
      this.toastService.error('Location already exists', 'Error');
      return;
    }
    this.submitted = true;
    if (this.data.action === 'edit') {
      this.editSubmit(payload);
    } else {
      this.addSubmit(payload);
    }
  }

  editSubmit(payload: any) {
    const authMode = this.authStrategy.getCurrentAuthMode();
    const manualPayload = {
        address: payload.streetAddress || '',
        city: payload.city || '',
        state: payload.state || '',
        firmLocation: payload.siteName || '',
        zipCode: payload.zipCode || '',
        phoneNumber: payload.phoneNumber || '',
        tenantId: localStorage.getItem('tenantId') || '',
        isPrimaryAddress: Boolean(payload.isPrimary),
        isActive: Boolean(payload.isActive),
        country: 'USA',
        firmLocationDetailsId: payload.id || '',
        isDeleted: payload.isDeleted,
        sourceType: payload.sourceType || (authMode === 'manual' ? "NonSSO" : "SSO")
    };
      
    this.adminService.editLocationManual(manualPayload).subscribe({
        next: (response) => {
          if (response?.data?.editFirmLocation?.success) {
            this.toastService.success('Location updated successfully', 'Success');
            this.submitted = false;
            this.dialogRef.close({ updated: true });
          } else {
            this.submitted = false;
            this.toastService.error(response?.data?.editFirmLocation?.message || 'Something went wrong', 'Error');
          }
        },
        error: (error) => {
          this.submitted = false;
          this.toastService.error('Failed to update location. Please try again.', 'Error');
          console.error('Edit location error:', error);
        }
    });
  }

  addSubmit(payload: any) {
    const authMode = this.authStrategy.getCurrentAuthMode();
    const manualPayload = {
        address: payload.streetAddress || '',
        city: payload.city || '',
        state: payload.state || '',
        firmLocation: payload.siteName || '',
        zipCode: payload.zipCode || '',
        phoneNumber: payload.phoneNumber || '',
        tenantId: localStorage.getItem('tenantId') || '',
        isPrimaryAddress: Boolean(payload.isPrimary),
        isActive: Boolean(payload.isActive),
        country: 'USA',
        sourceType: authMode === 'manual' ? "NonSSO" : "SSO"
    };
    this.adminService.addLocationManual(manualPayload).subscribe({
        next: (response) => {
          if (response?.data?.createFirmLocation?.success) {
            this.submitted = false;
            this.toastService.success('Location added successfully', 'Success');
            this.dialogRef.close({ added: true });
          } else {
            this.submitted = false;
            this.toastService.error(response?.data?.createFirmLocation?.message || 'Something went wrong', 'Error');
          }
        },
        error: (error) => {
          this.submitted = false;
          this.toastService.error('Failed to add location. Please try again.', 'Error');
          console.error('Add location error:', error);
        }
    });
  }

  changeStatus() {
    if (!this.LocationForm.value.isActive && this.LocationForm.value.isPrimary) {
      this.toastService.warning("Primary location must be active.", 'Warning', 4000);
      this.LocationForm.get('isActive')?.setValue(true);
      return;
    }
  }

  changePrimary() {
    if(this.data.action === 'edit' && (this.data.data.dataToEdit.isPrimary || this.data.data.dataToEdit.isPrimaryAddress) && !this.LocationForm.value.isPrimary) {
      this.toastService.warning("Please select another location as primary before unchecking 'Set as Primary'.", 'Warning', 4000);
      this.LocationForm.get('isPrimary')?.setValue(true);
      return;
    }
  }

}