import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter, Input, ElementRef, ViewChild } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
    AbstractControl,
} from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { SearchableDropdownComponent } from '@kingprobate/modules/shared/ui';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { CurrentUserService } from 'src/services/current-user.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { AccountInformationService } from 'modules/admin/src/lib/services/accountInformation.service';

@Component({
    selector: 'app-edit-profile',
    templateUrl: './edit-profile.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        IconsComponent,
        SearchableDropdownComponent,
        NgxMaskDirective,
        TrimInputDirective,
        NumericDirective
    ],
    providers: [
        provideNgxMask()
    ],
})
export class EditProfileComponent implements OnInit {
    @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
    @Input() initialUserData: any = {};
    @Output() profileUpdated = new EventEmitter<any>();
    @Output() cancelled = new EventEmitter<void>();
    @Output() closed = new EventEmitter<void>();
    editProfileForm!: FormGroup;
    isLoading = false;
    // States list for dropdown
    statesList = [
        { name: 'Alaska', value: 'AK', iid: 1 },
        { name: 'Alabama', value: 'AL', iid: 2 },
        { name: 'Arkansas', value: 'AR', iid: 3 },
        { name: 'Arizona', value: 'AZ', iid: 5 },
        { name: 'California', value: 'CA', iid: 6 },
        { name: 'Colorado', value: 'CO', iid: 7 },
        { name: 'Connecticut', value: 'CT', iid: 8 },
        { name: 'Delaware', value: 'DE', iid: 10 },
        { name: 'Florida', value: 'FL', iid: 11 },
        { name: 'Georgia', value: 'GA', iid: 12 },
        { name: 'Hawaii', value: 'HI', iid: 14 },
        { name: 'Idaho', value: 'ID', iid: 16 },
        { name: 'Illinois', value: 'IL', iid: 17 },
        { name: 'Indiana', value: 'IN', iid: 18 },
        { name: 'Iowa', value: 'IA', iid: 15 },
        { name: 'Kansas', value: 'KS', iid: 19 },
        { name: 'Kentucky', value: 'KY', iid: 20 },
        { name: 'Louisiana', value: 'LA', iid: 21 },
        { name: 'Maine', value: 'ME', iid: 24 },
        { name: 'Maryland', value: 'MD', iid: 23 },
        { name: 'Massachusetts', value: 'MA', iid: 22 },
        { name: 'Michigan', value: 'MI', iid: 25 },
        { name: 'Minnesota', value: 'MN', iid: 26 },
        { name: 'Mississippi', value: 'MS', iid: 29 },
        { name: 'Missouri', value: 'MO', iid: 27 },
        { name: 'Montana', value: 'MT', iid: 30 },
        { name: 'Nebraska', value: 'NE', iid: 33 },
        { name: 'Nevada', value: 'NV', iid: 37 },
        { name: 'New Hampshire', value: 'NH', iid: 34 },
        { name: 'New Jersey', value: 'NJ', iid: 35 },
        { name: 'New Mexico', value: 'NM', iid: 36 },
        { name: 'New York', value: 'NY', iid: 38 },
        { name: 'North Carolina', value: 'NC', iid: 31 },
        { name: 'North Dakota', value: 'ND', iid: 32 },
        { name: 'Ohio', value: 'OH', iid: 39 },
        { name: 'Oklahoma', value: 'OK', iid: 40 },
        { name: 'Oregon', value: 'OR', iid: 41 },
        { name: 'Pennsylvania', value: 'PA', iid: 42 },
        { name: 'Rhode Island', value: 'RI', iid: 44 },
        { name: 'South Carolina', value: 'SC', iid: 45 },
        { name: 'South Dakota', value: 'SD', iid: 46 },
        { name: 'Tennessee', value: 'TN', iid: 47 },
        { name: 'Texas', value: 'TX', iid: 48 },
        { name: 'Utah', value: 'UT', iid: 50 },
        { name: 'Vermont', value: 'VT', iid: 53 },
        { name: 'Virginia', value: 'VA', iid: 51 },
        { name: 'Washington', value: 'WA', iid: 54 },
        { name: 'West Virginia', value: 'WV', iid: 56 },
        { name: 'Wisconsin', value: 'WI', iid: 55 },
        { name: 'Wyoming', value: 'WY', iid: 57 }
    ];
    selectedFile: File | null = null;
    originalFormData: any = {};
    isUpdating = false;
    isAttorneyIdRequired = false;

    constructor(
        private fb: FormBuilder,
        private currentUserService: CurrentUserService,
        private toastService: ToastService,
        private apiService: AccountInformationService
    ) { }
    ngOnInit(): void {
        this.initForm();
        this.loadUserProfile();
        // this.editProfileForm.get('registrationNo')?.disable();
    }
    initForm(): void {
        const existingAttorneyId = this.initialUserData.registrationNo || '';
        const attorneyIdValidators = existingAttorneyId ? [Validators.required, Validators.maxLength(10), Validators.minLength(5)] : [ Validators.maxLength(10), Validators.minLength(5)];
        this.isAttorneyIdRequired = this.initialUserData.registrationNo ? true : false;
        
        
        this.editProfileForm = this.fb.group({
            firstName: [this.initialUserData.firstName || '', Validators.required],
            lastName: [this.initialUserData.lastName || '', Validators.required],
            phoneNumber: [this.initialUserData.phoneNumber || '', [Validators.required, Validators.maxLength(14), Validators.minLength(10)]],
            email: [{ value: this.initialUserData.email || '', disabled: true }, [Validators.required, Validators.email]],
            streetAddress: [this.initialUserData.streetAddress || ''],
            city: [this.initialUserData.city || ''],
            state: [this.initialUserData.state || ''],
            zip: [this.initialUserData.zip || '', [Validators.minLength(5)]],
            registrationNo: [existingAttorneyId, attorneyIdValidators],
        });
    }
    
    get firstName(): AbstractControl | null { return this.editProfileForm.get('firstName'); }
    get lastName(): AbstractControl | null { return this.editProfileForm.get('lastName'); }
    get phoneNumber(): AbstractControl | null { return this.editProfileForm.get('phoneNumber'); }
    get email(): AbstractControl | null { return this.editProfileForm.get('email'); }
    get registrationNo(): AbstractControl | null { return this.editProfileForm.get('registrationNo'); }

    loadUserProfile(): void {
        this.isLoading = true;
        const userId = localStorage.getItem('emailId') || '';
        this.currentUserService.getUserProfile(userId).subscribe({
            next: (response: any) => {
                const userData = response.data.userById;
                const loadedAttorneyId = userData.attorneyId || '';
                
                // Apply same validation logic as initForm
                const attorneyIdValidators = loadedAttorneyId ? [Validators.required, Validators.maxLength(10), Validators.minLength(5)] : [Validators.maxLength(10), Validators.minLength(5)];
                this.isAttorneyIdRequired = loadedAttorneyId ? true : false;
                
                // Update the registrationNo control with new validators
                const registrationNoControl = this.editProfileForm.get('registrationNo');
                if (registrationNoControl) {
                    registrationNoControl.setValidators(attorneyIdValidators);
                    registrationNoControl.updateValueAndValidity();
                }
                
                this.editProfileForm.patchValue({
                    firstName: userData.firstName || '',
                    lastName: userData.lastName || '',
                    phoneNumber: userData.userPhoneNumber || '',
                    email: userData.userEmail || '',
                    streetAddress: userData.userAddress || '',
                    city: userData.userCity || '',
                    state: userData.userState || '',
                    zip: userData.userZipCode || '',
                    registrationNo: loadedAttorneyId
                });
                this.originalFormData = this.editProfileForm.getRawValue();
                this.isLoading = false;
            },
            error: (error: any) => {
                console.error('Error loading user profile:', error);
                this.isLoading = false;
            }
        });
    }
    onUpdate(): void {
        this.editProfileForm.markAllAsTouched();

        if (this.editProfileForm.valid) {
            const formData = this.editProfileForm.getRawValue();
            
            // Check if any data has changed
            // const hasChanges = JSON.stringify(formData) !== JSON.stringify(this.originalFormData);
            // if (!hasChanges) {
            //     // this.toastService.info('No changes detected');
            //     return;
            // }

            this.isUpdating = true;

            const profileModel = {
                emailId: formData.email,
                firstName: formData.firstName,
                lastName: formData.lastName,
                streetAddress: formData.streetAddress,
                city: formData.city,
                state: formData.state || '',
                zipCode: formData.zip,
                phoneNumber: formData.phoneNumber,
                attorneyId: formData.registrationNo || '',
                tenantId: localStorage.getItem('tenantId') || '',
                tenantName: localStorage.getItem('tenantName') || '',
                isPasswordChanged: false
            };

            this.currentUserService.saveUserProfile(profileModel).subscribe({
                next: (response: any) => {
                    if (response?.data?.editProfile?.success) {
                        // Update CurrentUserService (which handles localStorage sync automatically)
                        this.currentUserService.updateUserProfile({
                            firstName: profileModel.firstName,
                            lastName: profileModel.lastName,
                            email: profileModel.emailId,
                            userEmail: profileModel.emailId,
                            userAddress: profileModel.streetAddress,
                            userCity: profileModel.city,
                            userState: profileModel.state || '',
                            userZipCode: profileModel.zipCode,
                            userPhoneNumber: profileModel.phoneNumber,
                            name: `${profileModel.firstName} ${profileModel.lastName}`
                        });
                        
                        // Force signal update for immediate UI refresh
                        this.currentUserService.userSignal.set({
                            ...this.currentUserService.userSignal(),
                            firstName: profileModel.firstName,
                            lastName: profileModel.lastName,
                            userPhoneNumber: profileModel.phoneNumber,
                            name: `${profileModel.firstName} ${profileModel.lastName}`
                        });
                        this.handleAttorneyUpdate(formData);
                        
                        // this.toastService.success('Profile updated successfully', 'Success');
                        this.profileUpdated.emit(profileModel);
                        this.closed.emit();
                    } else {
                        this.toastService.error('Profile update failed', 'Error');
                    }
                    this.isUpdating = false;
                },
                error: (error: any) => {
                    this.toastService.error('Error updating profile', 'Error');
                    this.isUpdating = false;
                }
            });
        }
    }

    private handleAttorneyUpdate(formValues: any): void {
        const attorneyModel = {
          model: {
            id: localStorage.getItem('userId') || '',
            isActive: true,
            isDelete: false,
            name: `${formValues.firstName} ${formValues.lastName}`,
            phoneNumber: formValues.phoneNumber || '',
            registrationNo: formValues.registrationNo || '',
            siteId: null,
            address: {
              addressType: null,
              city: formValues.city || '',
              country: 'USA',
              isPrimary: null,
              postalOffice: null,
              state: formValues.state || '',
              streetAddress1: formValues.streetAddress || '',
              zipCode: formValues.zip || '',
            },
          },
          matterData: [],
        };

        this.apiService.createOrUpdateAttorney(attorneyModel).subscribe({
          next: (attorneyResponse: any) => {
            const attorneyResult =
              attorneyResponse?.data?.createOrUpdateAttorney;
            if (attorneyResult?.status === 1) {
                this.toastService.success(
                  'User Details Updated Successfully!',
                  'Success'
                );
            } else {
              this.toastService.error(
                'Failed to update User Details!',
                'Error'
              );
            }
            this.closeModal();
          },
          error: (attorneyError: any) => {
            console.error('Attorney API Error:', attorneyError);
            this.toastService.error('Failed to update User Details!', 'Error');
            this.closeModal();
          },
        });
    }

    closeModal(): void {
        this.closed.emit();
    }
    onStateSelect(state: any): void {
        this.editProfileForm.patchValue({ state: state });
    }
    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            const file = input.files[0];
            if (file.size <= 2097152) {
                this.selectedFile = file;
            } else {
                this.selectedFile = null;
                alert('File size exceeds the 2MB limit.');
                input.value = '';
            }
        }
    }
    removeFile(): void {
        this.selectedFile = null;
        if (this.fileInputRef) {
            this.fileInputRef.nativeElement.value = '';
        }
    }
    onCancel(): void {
        this.cancelled.emit();
    }
    onOverlayClick(event: MouseEvent): void {
        if (event.target === event.currentTarget) {
            this.closeModal();
        }
    }


}