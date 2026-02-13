import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AdminService } from '../services/admin.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { CREATE_LOCATION_FETCH, UPDATE_LOCATION_FETCH } from '../GraphQL/mutation';

@Component({
    selector: 'app-location-modal',
    standalone: true,
    imports: [CommonModule, NgxMaskDirective, NumericDirective, ReactiveFormsModule],
    providers: [
        provideNgxMask()
    ],
    templateUrl: './transfer-vehicle-modal.component.html',
    styleUrls: ['./transfer-vehicle-modal.component.scss'],
})
export class TransferVehicleModalComponent {

    
    isLoading: boolean = false;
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
        public dialogRef: MatDialogRef<TransferVehicleModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) { }

    ngOnInit(): void {
        this.locations = this.data.data.locations;
    }

    closeDialog() {
        this.dialogRef.close(false);
    }

    handleFail() {
        this.dialogRef.close({ result: false });
    }

    handleSuccess() {
        this.dialogRef.close({ result: true });
    }


}