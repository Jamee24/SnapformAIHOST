import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';



@Component({
    selector: 'app-confirm-popup',
    templateUrl: './confirm-popup.component.html',
    styleUrls: ['./confirm-popup.component.scss'],
})
export class ConfirmPopUpComponent implements OnInit {


    constructor(public dialogRef: MatDialogRef<ConfirmPopUpComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any) {

    }

    ngOnInit(): void {
    }

}