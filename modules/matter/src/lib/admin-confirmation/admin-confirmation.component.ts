import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { AdminService } from '../services/admin.service';
import { ALL_ATTORNEY_QUERY, judgeMatters, matterListBelongAttorneyFetch, ORGANIZATION_MATTERS_QUERY_FETCH } from '../GraphQL/queries';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-admin-confirmation',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './admin-confirmation.component.html',
  styleUrls: ['./admin-confirmation.component.scss'],
})
export class AdminConfirmationComponent {

  judgeMatters: any = [];
  judges: any = [];
  selectedAttorneys: string[] = [];
  isDisabled: boolean = true;
  reassignedData: any = [];
  isLoading: boolean = true;
  name: string = '';
  associatedData: any = [];
  type: string = '';
  dependent: string = '';
  attorneysMatter: any = [];
  attorneys: any = [];

  constructor(
    private dialogRef: MatDialogRef<AdminConfirmationComponent>,
    private toastService: ToastService,
    private adminService: AdminService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    console.log(this.data);
    if(this.data.data.type === 'attorney') {
      this.getAttorneyMatter(this.data.data.dataToEdit.iid || this.data.data.dataToEdit.userId);
      this.fetchAttorneys();
    } else {
      this.associatedData = this.data.data.associatedData;
      this.isLoading = false;
      this.associatedData.length ? this.isDisabled = true : this.isDisabled = false;
    }
    this.type = this.data.data.type;
    this.dependent = this.data.data.dependent;
    this.name = this.data.data.dataToEdit.siteName;
    this.type === 'location' ? this.name = this.data.data.dataToEdit.siteName : this.name = this.data.data.dataToEdit.name || this.data.data.dataToEdit.username;
    // this.judges = this.data.data.judges;
    // this.judges = this.judges.filter((judge: any) => judge.iid !== this.data.data.dataToEdit.iid);
    // console.log(this.judges);
  }

  fetchAttorneys() {
    this.adminService.getAttorneys(ALL_ATTORNEY_QUERY).subscribe({
      next: (response) => {
        if(response.data.attorneyList.nodes) {
          const attorneys = response.data.attorneyList.nodes;
          this.attorneys = attorneys.filter((attorney: any) => {
            const { dataToEdit } = this.data.data;
            if (dataToEdit.iid) {
              // Exclude if iid matches
              return attorney.iid !== dataToEdit.iid && attorney.isActive;
            } else if (dataToEdit.userId) {
              // Exclude if userId matches
              return attorney.iid !== dataToEdit.userId && attorney.isActive;
            }
          });
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  getAssociatedData() {
    // this.isLoading = true;
    if(this.data.type === 'attorney') {
      // this.getAttorneyMatter(this.data.data.dataToEdit.iid);
      // this.isLoading = false;
    } 
  }

  titleCase(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  getAttorneyMatter(id: string) {
    this.isLoading = true;
    this.adminService.getAttorneyMatters(matterListBelongAttorneyFetch, id).subscribe({
      next: (response) => {
        if(response.data.matterListBelongAttorney) {
          const attorneysMatter = response.data.matterListBelongAttorney.matters;
          this.associatedData = attorneysMatter.filter((matter: any) => matter.stageStatus !== 'Completed' && matter.status !== 'closed' );
          this.associatedData.length ? this.isDisabled = true : this.isDisabled = false;
          this.isLoading = false;
        } else {
          this.toastService.error('Something went wrong', 'Error');
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
        this.isLoading = false;
      }
    })
  }

  onAttorneyChange(attorney: any, item: any) {
    if (attorney && attorney.isActive) {
      const exists = this.selectedAttorneys.some(
        (selected: any) => selected.matterId === item.matterId
      );
      
      if (!exists) {
        this.reassignedData.push({ matterId: item.id, attorneyId: attorney.iid });
        this.selectedAttorneys.push(item);
      }
      this.checkAllSelected()
    } else {
      this.toastService.error('Judge is inactive!!', 'Error');
    }
  }

  handleSuccess() {
    if(!this.isDisabled) {
      this.dialogRef.close({ result: true, reassignedData: this.reassignedData });
    } else {
      this.toastService.error('Please select an attorney for all matters', 'Error');
    }
  }

  handleFail() {
    this.dialogRef.close({ result: false });
  }

  checkAllSelected() {
    if(this.associatedData.length) {
      if(this.selectedAttorneys.length === this.associatedData.length) {
        this.isDisabled = false;
        return;
      }
      this.isDisabled = true;
    } else {
      this.isDisabled = false;
    }
  }

  closeDialog(){
    this.dialogRef.close({ result: false });
  }

}