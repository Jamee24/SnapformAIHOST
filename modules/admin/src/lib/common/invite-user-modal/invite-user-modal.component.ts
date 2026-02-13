import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AccountInformationService } from '../../services/accountInformation.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { MatDialogRef } from '@angular/material/dialog';
import { TrimInputDirective } from './../../../../../auth/src/lib/dir/trimInput';
import { CurrentUserService } from 'src/services/current-user.service';
@Component({
    selector: 'app-invite-user-modal',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        IconsComponent,
        TrimInputDirective
    ],
    templateUrl: './invite-user-modal.component.html',
    styleUrls: ['./invite-user-modal.component.css']
})
export class InviteUserModalComponent implements OnInit {
    inviteForm!: FormGroup;
    isLoading = false;

    constructor(
        private fb: FormBuilder,
        private accountInformationService: AccountInformationService,
        private toastService: ToastService,
        public dialogRef: MatDialogRef<InviteUserModalComponent>,
        private currentUserService: CurrentUserService
    ) { }

    ngOnInit(): void {
        // Initialize the form with a FormArray of users
        this.inviteForm = this.fb.group({
            users: this.fb.array([this.createUserFormGroup()])
        });
    }

    // A getter to easily access the 'users' FormArray
    get users(): FormArray {
        return this.inviteForm.get('users') as FormArray;
    }

    /**
     * Creates a new FormGroup for a single user with validation.
     * @returns A FormGroup for a new user.
     */
    createUserFormGroup(): FormGroup {
        return this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            email: ['', [Validators.required, this.strictEmailValidator.bind(this), this.domainValidator.bind(this)]]
        });
    }

    /**
     * Adds a new user's form group to the FormArray.
     */
    addMoreUser(): void {
        this.users.push(this.createUserFormGroup());
    }

    /**
     * Removes a user's form group from the FormArray.
     * @param index The index of the user to remove.
     */
    removeUser(index: number): void {
        if (this.users.length > 1) {
            this.users.removeAt(index);
        }
    }

    /**
     * Closes the modal.
     */
    onClose(fromAPI?: boolean): void {
        if (fromAPI) {
            this.dialogRef.close({ send: true });
        } else {
            this.dialogRef.close();
        }
    }

    /**
     * Handles the form submission.
     */
    onSubmit(): void {
        // Check for duplicate emails before submission
        if (this.hasDuplicateEmails()) {
            this.toastService.error('Duplicate email addresses are not allowed. Please ensure all email addresses are unique.', 'Error');
            // Mark all controls as touched to show validation errors including duplicates
            this.inviteForm.markAllAsTouched();
            return;
        }

        if (this.inviteForm.valid) {
            this.isLoading = true;
            
            // Extract users data from form
            const usersData = this.inviteForm.get('users')?.value || [];
            
            const tenantName = localStorage.getItem('tenantName');
            const emailId = localStorage.getItem('emailId');
            
            // Determine source type based on authentication method
            const sourceType = this.currentUserService.isManualLogin() ? 'NonSSO' : 'SSO';
            
            // Call the API to invite bulk users
            this.accountInformationService.inviteBulkUsers(tenantName, usersData, emailId, sourceType).subscribe({
                next: (response) => {
                    this.isLoading = false;
                    
                    if (response && response?.data?.addBulkUserInvites) {
                        const inviteResults = response.data.addBulkUserInvites;
                        let successCount = 0;
                        
                        // Process each invite result
                        inviteResults.forEach((result: any) => {
                            if (result.success) {
                                successCount++;
                                this.toastService.success(result.message || 'Invite sent successfully', 'Success');
                            } else {
                                this.toastService.error(result.message || 'Failed to send invite', 'Error');
                            }
                        });
                        
                        // Close modal if there were any successful invites
                        if (successCount > 0) {
                            setTimeout(() => {
                                this.onClose(true); // Close modal and indicate success
                            }, 2000); // Delay to allow users to see the toast messages
                        }
                    } else {
                        this.toastService.error('Failed to send invites', 'Error');
                    }
                },
                error: (error) => {
                    this.isLoading = false;
                    this.toastService.error('Failed to send invites', 'Error');
                    console.error('Error sending invites:', error);
                }
            });
        } else {
            // Mark all controls as touched to show validation errors
            this.inviteForm.markAllAsTouched();
        }
    }

    /**
     * Strict email validator that checks for proper email format.
     * @param control The form control to validate.
     * @returns Validation error object or null if valid.
     */
    strictEmailValidator(control: any) {
        const email = control.value;
        if (!email) return null;
        
        // Strict email regex pattern
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        
        // Additional checks for invalid characters and format
        const hasInvalidChars = /[#$%&*(){}\[\]\\|;:'",<>?/~`!^]/.test(email);
        const hasValidDomain = /@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
        
        if (!emailPattern.test(email) || hasInvalidChars || !hasValidDomain) {
            return { invalidEmail: true };
        }
        
        return null;
    }

    /**
     * Domain validator for SSO users - ensures invited emails match current user's domain.
     * @param control The form control to validate.
     * @returns Validation error object or null if valid.
     */
    domainValidator(control: any) {
        const email = control.value;
        if (!email || this.currentUserService.isManualLogin()) {
            return null; // Skip validation for manual login users
        }
        
        const currentUserEmail = localStorage.getItem('emailId');
        if (!currentUserEmail) return null;
        
        const currentDomain = currentUserEmail.split('@')[1];
        const inviteDomain = email.split('@')[1];
        
        if (currentDomain && inviteDomain && currentDomain !== inviteDomain) {
            return { 
                domainMismatch: {
                    allowedDomain: currentDomain,
                    example: `@${currentDomain}`
                }
            };
        }
        
        return null;
    }

    /**
     * Checks for duplicate email addresses in the form.
     * @returns True if there are duplicate emails, otherwise false.
     */
    hasDuplicateEmails(): boolean {
        const emails = this.users.controls.map(control => 
            control.get('email')?.value?.toLowerCase().trim()
        ).filter(email => email); // Filter out empty emails
        
        const uniqueEmails = new Set(emails);
        return emails.length !== uniqueEmails.size;
    }

    /**
     * Checks if a specific email field has a duplicate value.
     * @param index The index of the email field to check.
     * @returns True if this email is duplicated elsewhere in the form.
     */
    isDuplicateEmail(index: number): boolean {
        const currentEmail = this.users.at(index).get('email')?.value?.toLowerCase().trim();
        if (!currentEmail) return false;
        
        return this.users.controls.some((control, i) => 
            i !== index && 
            control.get('email')?.value?.toLowerCase().trim() === currentEmail
        );
    }

    /**
     * Checks if the "Send Invite" button should be enabled.
     * @returns True if the form is valid and there's at least one user, otherwise false.
     */
    isFormValid(): boolean {
        return this.inviteForm.valid && this.users.length > 0 && !this.hasDuplicateEmails();
    }

    /**
     * Returns the controls as an array of FormGroups to satisfy the template's type checking.
     * This is the recommended practice for type safety in templates.
     */
    getUserControls(): FormGroup[] {
        return this.users.controls as FormGroup[];
    }
}
