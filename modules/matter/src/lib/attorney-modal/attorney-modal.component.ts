import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AdminService } from '../services/admin.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { ALL_SITENAME_QUERY, matterListBelongAttorneyFetch } from '../GraphQL/queries';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { CREATE_ATTORNEY_FETCH, REASSIGN_ATTORNEY } from '../GraphQL/mutation';
import { AdminConfirmationComponent } from '../admin-confirmation/admin-confirmation.component';

@Component({
  selector: 'app-attorney-modal',
  standalone: true,
  imports: [ CommonModule, NumericDirective, ReactiveFormsModule, NgxMaskDirective ],
  providers: [
    provideNgxMask()
  ],
  templateUrl: './attorney-modal.component.html',
  styleUrls: ['./attorney-modal.component.scss'],
})
export class AttorneyModalComponent implements OnInit {

  attorneyForm!: FormGroup;
  submitted: boolean = false;
  sites: any = [];
  prefilledData: any = {};
  firstName: string = '';
  lastName: string = '';
  attorneys: any = [];
  matterData: any = [];
  attorneysMatter: any = [];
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
    public dialogRef: MatDialogRef<AttorneyModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private adminService: AdminService,
    private toastService: ToastService,
    private dialog: MatDialog
  ) { }

  ngOnInit() {
    this.getAllSites();
    this.attorneys = this.data.data.attorneys;
    if (this.data.action === 'edit') {
      this.prefilledData = this.data.data.dataToEdit;
      const [firstName, ...lastnameParts] = this.prefilledData.name.split(' ');
      this.firstName = firstName;
      this.lastName = lastnameParts.join(' ');
      this.createForm(this.prefilledData);
      this.getAttorneyMatter(this.prefilledData.iid);
    } else {
      this.createForm();
    }
  }

  createForm(prefilledData?: any) {
    this.attorneyForm = new FormGroup({
      firstName: new FormControl(prefilledData ? this.firstName : '', [ Validators.required ]),
      lastName: new FormControl(prefilledData ? this.lastName : '', [ Validators.required ]),
      phoneNumber: new FormControl(prefilledData ? prefilledData.phoneNumber : '', [ Validators.required, Validators.maxLength(14) ]),
      registrationNo: new FormControl(prefilledData ? prefilledData.registrationNo : '', [ Validators.required, Validators.maxLength(10) ]),
      siteName: new FormControl(prefilledData ? prefilledData.siteId : '', Validators.required),
      streetAddress1: new FormControl(prefilledData ? prefilledData.address.streetAddress1 : '', [ Validators.required ]),
      city: new FormControl(prefilledData ? prefilledData.address.city : ''),
      state: new FormControl(prefilledData ? prefilledData.address.state : 'OH'),
      zipCode: new FormControl(prefilledData ? prefilledData.address.zipCode : '', [ Validators.required, Validators.minLength(5), Validators.maxLength(6) ]),
      isActive: new FormControl(prefilledData ? prefilledData.isActive : true, Validators.required),
      id: new FormControl(prefilledData ? prefilledData.iid : ''),
    });
  }

  getAllSites() {
    this.adminService.getAllSites(ALL_SITENAME_QUERY).subscribe({
      next: (res) => {
        if (res) {
          this.sites = res.data.locationList;
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      }, 
      error: () => {
        this.toastService.error('Something went wrong', 'Error');
      } 
    });
  }

  getAttorneyMatter(id: string) {
    this.adminService.getAttorneyMatters(matterListBelongAttorneyFetch, id).subscribe({
      next: (response) => {
        if(response.data.matterListBelongAttorney) {
          const attorneysMatter = response.data.matterListBelongAttorney.matters;
          this.attorneysMatter = attorneysMatter.filter((matter: any) => matter.stageStatus !== 'Completed');
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    })
  }

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSubmit() {
    if (this.attorneyForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const trimmedFirstName = this.attorneyForm.value.firstName.trim()
    const trimmedLastName = this.attorneyForm.value.lastName.trim()
    const trimmedCity = this.attorneyForm.value.city?.trim()
    const trimmedStreetAddress = this.attorneyForm.value.streetAddress1?.trim()
    const payload: any = {
      id: this.attorneyForm.value.id,
      isActive: this.attorneyForm.value.isActive,
      name: `${trimmedFirstName} ${trimmedLastName}`,
      phoneNumber: this.attorneyForm.value.phoneNumber,
      registrationNo: this.attorneyForm.value.registrationNo,
      siteId: this.attorneyForm.value.siteName, 
      isDelete: false,
      address: {
        city: trimmedCity,
        country: null,
        state: this.attorneyForm.value.state,
        streetAddress1: trimmedStreetAddress,
        zipCode: this.attorneyForm.value.zipCode,
      }
    };
    const isDuplicate = this.attorneys.some((attorney: any) => 
      attorney.registrationNo.toLowerCase() === payload.registrationNo.toLowerCase() && (this.data.action === 'edit' ? attorney.iid !== this.data.data.dataToEdit.iid : true) // Exclude current court if editing
    );
    if (isDuplicate) {
      this.toastService.error('Attorney already exists', 'Error');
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
    this.adminService.updateAttorney(REASSIGN_ATTORNEY, payload, this.matterData).subscribe({
      next: (response) => {
        if (response.data.updateAttorney.status) {
          this.toastService.success('Attorney updated successfully', 'Success');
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
    this.adminService.addAttorney(CREATE_ATTORNEY_FETCH, payload).subscribe({
      next: (response) => {
        if (response.data.createAttorney.iid) {
          this.submitted = false;
          this.toastService.success('Attorney added successfully', 'Success');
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

  onActive() {
    this.matterData = [];
  }

  changeStatus() {
    if(this.data.action === 'edit') {
      const dialogRef = this.dialog.open(AdminConfirmationComponent, {
        width: '900px',
        data: {
          action: 'inactive',
          data: {
            type: 'attorney',
            dataToEdit: this.data.data.dataToEdit,
            associatedData: this.attorneysMatter,
            dependent: 'matter'
          }
        },
        disableClose: true
      });
      dialogRef.afterClosed().subscribe(response => {
        if (response.result) {
          this.matterData = response.reassignedData;
        } else {
          this.attorneyForm.get('isActive')?.setValue(true);
        }
      })
    }
  }

}