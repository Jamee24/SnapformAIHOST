import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ApiService } from 'src/services/apiService.service';
import { CREATE_LOCATION_FETCH, UPDATE_LOCATION_FETCH } from '../../GraphQL/mutation';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { ORGANIZATION_MATTERS_QUERY_FETCH } from '../../GraphQL/queries';
import { CommonModule } from '@angular/common';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';

@Component({
  selector: 'app-add-location',
  standalone: true,
  imports: [ ReactiveFormsModule, NgxMaskDirective, CommonModule, NumericDirective ],
  providers: [
    provideNgxMask()
  ],
  templateUrl: './add-location.component.html',
  styleUrls: ['./add-location.component.scss']
})
export class AddLocationComponent implements OnInit {
  LocationForm!: FormGroup;
  isEditMode: boolean = false;
  toast!: any;
  locationList: any[] = [];
  submitted = false;

  constructor(
    private dialogRef: MatDialogRef<AddLocationComponent>,
    private _apiService: ApiService,
    private toastr: ToastrService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    if (this.data) {
      this.isEditMode = true;
      this.initializeForm(this.data);
    } else {
      this.isEditMode = false;
      this.initializeForm();
    }
    this.getListByFetch();
  }

  async getListByFetch() {
    const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
      },
      body: JSON.stringify({
        query: ORGANIZATION_MATTERS_QUERY_FETCH
      })
    })
    const rsponseBody = await response.json();
    this.locationList = rsponseBody.data.locationList;
  }

  initializeForm(locationData?: any) {
    this.LocationForm = new FormGroup({
      siteName: new FormControl(locationData ? locationData.siteName : '', [ Validators.required, Validators.maxLength(25) ]),
      phoneNumber: new FormControl(locationData ? locationData.phoneNumber : '', [ Validators.required, Validators.maxLength(14) ]),
      streetAddress: new FormControl(locationData ? locationData.streetAddress : '', Validators.required),
      city: new FormControl(locationData ? locationData.city : ''),
      state: new FormControl(locationData ? locationData.state : '', Validators.required),
      zipCode: new FormControl(locationData ? locationData.zipCode : '', [Validators.minLength(5)]),
      isActive: new FormControl(locationData ? locationData.isActive : true, Validators.required),
      id: new FormControl(locationData ? locationData.iid : ''),
    });

    // Optionally use patchValue to populate form if locationData is provided
    if (locationData) {
      this.LocationForm.patchValue(locationData);
    }
  }

  closeDialog(result?: any) {
    this.dialogRef.close(result);
  }
  
  async onSubmit() {
    if (this.LocationForm.invalid) {
        this.toastr.error('Please fill out all required fields before submitting. Thank you!', 'Error');
        return;
    }
    const siteName = this.LocationForm.value.siteName.toLowerCase();
    const locationId = this.LocationForm.value.id;

    // Check for duplicate site names
    const isDuplicate = this.locationList.some((location: any) => 
        location.siteName.toLowerCase() === siteName &&
        (!this.isEditMode || location.iid !== locationId)  // Exclude current location if editing
    );
    
    if (isDuplicate) {
        this.displayToast('Location Already Exists', 'Error', 'e');
        return;
    }

    const payload = {
        ...this.LocationForm.value,
        isDelete: false
    };

    // Remove id from payload if creating a new location
    if (!this.isEditMode) {
        delete payload.id;
    }

    try {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                tenantId: this._apiService.ConfigurationModel.tenantId,
                Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: this.isEditMode ? UPDATE_LOCATION_FETCH : CREATE_LOCATION_FETCH,
                variables: {
                    model: payload,
                },
            })
        });

        const responseBody = await response.json();
        if (this.isEditMode && responseBody.data.updateLocation) {
            this.displayToast('Location Updated Successfully', 'Updated', 's');
            this.closeDialog({ updated: true });
        } else if (!this.isEditMode && responseBody.data.createLocation) {
            this.displayToast('Location Created Successfully', 'Created', 's');
            this.closeDialog({ created: true });
        }
    } catch (error) {
        this.displayToast('An error occurred', 'Error', 'e');
    }
  }

  displayToast(message: string, title: string, type: string) {
    this.toast = {
      message: message,
      title: title,
      type: type,
      ic: {
        timeOut: 2500,
        closeButton: true,
      } as IndividualConfig,
    };
    if (type === 'e') {
      this.toastr.error(
        this.toast.message,
        this.toast.title,
        this.toast.ic,
      );
    } else {
      this.toastr.success(
        this.toast.message,
        this.toast.title,
        this.toast.ic,
      );
    }
  }
  
}
