import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { AdminService } from '../services/admin.service';
import { CREATE_JUDGE_FETCH, UPDATE_JUDGE_FETCH } from '../GraphQL/mutation';
import { judgeMatters, ORGANIZATION_MATTERS_QUERY_FETCH } from '../GraphQL/queries';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { AdminConfirmationComponent } from '../admin-confirmation/admin-confirmation.component';

function customEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const valid = emailPattern.test(value);
    return valid ? null : { invalidEmail: true };
  };
}

@Component({
  selector: 'app-judge-modal',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, NumericDirective, NgxMaskDirective ],
  providers: [
    provideNgxMask()
  ],
  templateUrl: './judge-modal.component.html',
  styleUrls: ['./judge-modal.component.scss'],
})
export class JudgeModalComponent implements OnInit {

  judgeForm!: FormGroup;
  courts: any = [];
  prefilledData: any = {};
  matterData: any = [];
  judgeMatters: any = [];
  judges: any = [];
  submitted: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<JudgeModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private adminService: AdminService,
    private toastService: ToastService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {    
    this.judges = this.data.data.judges;
    this.courts = this.data.data.courts;
    // this.loadData();
    if (this.data.action === 'edit') {
      this.getJudgeMatter(this.data.data.dataToEdit.iid)
      this.prefilledData = this.data.data.dataToEdit;
      this.createForm(this.prefilledData);
    } else {
      this.createForm();
    }
  }

  getJudgeMatter(id: string) {
    this.adminService.getJudgeMatters(judgeMatters, id).subscribe({
      next: (response) => {
        if(response.data.matterListBelongJudges) {
          this.judgeMatters = response.data.matterListBelongJudges.matters;
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    })
  }

  // loadData() {
  //   this.adminService.getListByFetch(ORGANIZATION_MATTERS_QUERY_FETCH).subscribe({
  //     next: (response) => {
  //       const courts = response.data.courtsList.nodes;
  //       this.courts = courts.filter((court: any) => court.isActive);
  //     },
  //     error: (error) => {
  //       this.toastService.error('Something went wrong', 'Error');
  //     }
  //   });
  // }

  createForm(prefilledData?: any) {
    this.judgeForm = new FormGroup({
      name: new FormControl(prefilledData ? prefilledData.name : '', [ Validators.required, Validators.maxLength(25) ]),
      emailId: new FormControl(prefilledData ? prefilledData.emailId : '', [ Validators.required, customEmailValidator() ]),
      phoneNumber: new FormControl(prefilledData ? prefilledData.phoneNumber : '', [ Validators.required, Validators.maxLength(14) ]),
      registrationNumber: new FormControl(prefilledData ? prefilledData.registrationNumber : '', Validators.maxLength(10)),
      court_Id: new FormControl(prefilledData ? prefilledData.court_Id : ''),
      isActive: new FormControl(true, Validators.required),
      id: new FormControl(prefilledData ? prefilledData.iid : ''),
    });
  }

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSubmit() {
    if (this.judgeForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const trimmedName = this.judgeForm.value.name.trim();
    const payload = {
      isDelete: false,
      ...this.judgeForm.value,
      name: trimmedName
    };
    const isDuplicate = this.judges.some((judge: any) => 
      judge.name.toLowerCase() === payload.name.toLowerCase() && (this.data.action === 'edit' ? judge.iid !== this.data.data.dataToEdit.iid : true) // Exclude current judge if editing
    );
    if (isDuplicate) {
      this.toastService.error('Judge already exists', 'Error');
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
    this.adminService.updateJudge(UPDATE_JUDGE_FETCH, payload, this.matterData).subscribe({
      next: (response) => {
        if (response.data.updateJudge.status) {
          this.toastService.success('Judge updated successfully', 'Success');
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
    this.adminService.addJudge(CREATE_JUDGE_FETCH, payload).subscribe({
      next: (response) => {
        if (response.data.createJudge.iid) {
          this.submitted = false;
          this.toastService.success('Judge added successfully', 'Success');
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
  //         type: 'judge',
  //         data: {
  //           dataToEdit: this.data.data.dataToEdit,
  //           judges: this.judges
  //         }
  //       },
  //       disableClose: true
  //     });
  //     dialogRef.afterClosed().subscribe(response => {
  //       if (response.result) {
  //         this.matterData = response.reassignedAttorney;
  //         const payload = {
  //           isDelete: false,
  //           ...this.judgeForm.value
  //         };
  //       } else {
  //         this.judgeForm.get('isActive')?.setValue(true);
  //       }
  //     })
  //   }
  // }

}