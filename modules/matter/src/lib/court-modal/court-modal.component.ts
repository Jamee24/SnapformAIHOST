import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminConfirmationComponent } from '../admin-confirmation/admin-confirmation.component';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { AdminService } from '../services/admin.service';
import { CREATE_COURT_FETCH, UPDATE_COURT_FETCH } from '../GraphQL/mutation';
import { courtMatters } from '../GraphQL/queries';

@Component({
  selector: 'app-court-modal',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, NumericDirective ],
  templateUrl: './court-modal.component.html',
  styleUrls: ['./court-modal.component.scss'],
})
export class CourtModalComponent {

  courtForm!: FormGroup;
  courts: any = [];
  courtMatters: any = [];
  matterData: any = [];
  prefilledData: any = {};
  submitted: boolean = false;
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
    public dialogRef: MatDialogRef<CourtModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
    private toastService: ToastService,
    private adminService: AdminService
  ) { }

  ngOnInit(): void {
    this.courts = this.data.data.courts;
    if (this.data.action === 'edit') {
      this.getCourtMatters(this.data.data.dataToEdit.iid);
      this.prefilledData = this.data.data.dataToEdit;
      this.createForm(this.prefilledData);
    } else {
      this.createForm();
    }
  }

  getCourtMatters(id: string) {
    this.adminService.getCourtMatters(courtMatters, id).subscribe({
      next: (response) => {
        if(response.data.matterListBelongCourts) {
          this.courtMatters = response.data.matterListBelongCourts.matters;
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    })
  }

  createForm(prefilledData?: any) {
    this.courtForm = new FormGroup({
      name: new FormControl(prefilledData ? prefilledData.name : '', [ Validators.required]),
      streetAddress: new FormControl(prefilledData ? prefilledData.address.streetAddress1 : '', [ Validators.required ]),
      city: new FormControl(prefilledData ? prefilledData.address.city : ''),
      state: new FormControl(prefilledData ? prefilledData.address.state : '', Validators.required),
      zipCode: new FormControl(prefilledData ? prefilledData.address.zipCode : '', [Validators.minLength(5)]),
      isActive: new FormControl(prefilledData ? prefilledData.isActive : true, Validators.required),
      id: new FormControl(prefilledData ? prefilledData.iid : '')
    });
  }

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSubmit() {
    if (this.courtForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const payload: any = {
      isDelete: false,
      isActive: this.courtForm.value.isActive,
      id: this.courtForm.value.id,
      name: this.courtForm.value.name.trim(),
      address: {
        city: this.courtForm.value.city?.trim(),
        state: this.courtForm.value.state?.trim(),
        streetAddress1: this.courtForm.value.streetAddress?.trim(),
        zipCode: this.courtForm.value.zipCode?.trim()
      }
    };
    const isDuplicate = this.courts.some((court: any) => 
      court.name.toLowerCase() === payload.name.toLowerCase() && (this.data.action === 'edit' ? court.iid !== this.data.data.dataToEdit.iid : true) // Exclude current court if editing
    );
    if (isDuplicate) {
      this.toastService.error('Court already exists', 'Error');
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
    this.adminService.updateCourt(UPDATE_COURT_FETCH, payload, this.matterData).subscribe({
      next: (response) => {
        if (response.data.updateCourt.status) {
          this.toastService.success('Court updated successfully', 'Success');
          this.submitted = false;
          this.dialogRef.close({ updated: true });
        } else {
          this.submitted = false;
          this.toastService.error('Something went wrong', 'Error');
          this.closeDialog();
        }
      },
      error: (error) => {
        this.submitted = false;
        this.toastService.error('Something went wrong', 'Error');
        this.closeDialog();
      }
    });
  }

  addSubmit(payload: any) {
    delete payload.id;
    this.adminService.addCourt(CREATE_COURT_FETCH, payload).subscribe({
      next: (response) => {
        if (response.data.createCourt.iid) {
          this.submitted = false;
          this.toastService.success('Court added successfully', 'Success');
          this.dialogRef.close({ added: true });
        } else {
          this.submitted = false;
          this.toastService.error('Something went wrong', 'Error');
          this.closeDialog();
        }
      },
      error: (error) => {
        this.submitted = false;
        this.toastService.error('Something went wrong', 'Error');
        this.closeDialog();
      }
    });
  }

  // changeStatus() {
  //   if(this.data.action === 'edit') {
  //     const dialogRef = this.dialog.open(AdminConfirmationComponent, {
  //       width: '900px',
  //       data: {
  //         action: 'inactive',
  //         type: 'court',
  //         data: {
  //           dataToEdit: this.data.data.dataToEdit,
  //           courts: this.courts
  //         }
  //       },
  //       disableClose: true
  //     });
  //     dialogRef.afterClosed().subscribe(response => {
  //       if (response.result) {
  //         this.matterData = response.reassignedAttorney;
  //         const payload = {
  //           isDelete: false,
  //           ...this.courtForm.value
  //         };
  //       } else {
  //         this.courtForm.get('isActive')?.setValue(true);
  //       }
  //     })
  //   }
  // }

}