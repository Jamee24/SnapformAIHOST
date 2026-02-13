import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AccountInformationService } from 'modules/admin/src/lib/services/accountInformation.service';

@Component({
  selector: 'app-confimation-modal',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  templateUrl: './confimation-modal.component.html',
  styleUrls: ['./confimation-modal.component.scss'],
})
export class ConfimationModalComponent {
  attorneyCount: number | null = null;

  constructor(
    private dialogRef: MatDialogRef<ConfimationModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private accountInformationService: AccountInformationService
  ) {}

  ngOnInit(): void {
    if (this.data.action === 'Delete' && (this.data.data.dataToEdit.firmLocationId || this.data.data.dataToEdit.iid)) {
      const locationId = this.data.data.dataToEdit.firmLocationId || this.data.data.dataToEdit.iid;
      this.accountInformationService.getAttorneyCountForLocation(locationId, '').subscribe({
        next: (res) => {
          if (res && res.data && res.data.userCountForLocation) {
            this.attorneyCount = Number(res.data.userCountForLocation.count);
          } else {
            this.attorneyCount = 0;
          }
        },
        error: (err) => {
          console.error('Error fetching attorney count for location', err);
          this.attorneyCount = 0;
        }
      });
    }
  }

  closeDialog() {
    this.dialogRef.close({ result: false });
  }

  handleFail() {
    this.dialogRef.close({ result: false });
  }

  handleSuccess() {
    this.dialogRef.close({ result: true, action: this.data.action });
  }
}