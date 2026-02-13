import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditGuardMatterComponent } from '../edit-guard-matter/edit-guard-matter.component';
import { GuardianshipService } from '../guardianship.service';
import { SidebarService } from '../../../../matter/src/lib/services/sidebar.service';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'app-matter-info',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './matter-info.component.html',
  styleUrls: ['./matter-info.component.scss'],
})
export class MatterInfoComponent {
  userData: any;
  isReadOnlyMode: boolean = false;

  constructor(
    private dialog: MatDialog,
      private guardianService: GuardianshipService,
      private _sideBaseService: SidebarService,
      private currentUserService: CurrentUserService
  ) {}

  ngOnInit() {
    this.guardianService.guardianshipData$.subscribe(data => {
        this.userData = data;
        localStorage.setItem('guardianshipDataId',data.iid);

    });
    
    // Subscribe to read-only mode changes
    this.currentUserService.user$.subscribe(user => {
      this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
    });
  }

  get guardianshipType(): string {
    if (!this.userData || !this.userData.guardianshipType) {
      return 'N/A';
    }

    let type = this.userData.guardianshipType;
    const isLimited = this.userData.isLimited;
    const isInterim = this.userData.isInterim;
    const isEmergency = this.userData.isEmergency;

    if (isLimited) {
      let extraInfo = [];
      if (isInterim) {
        extraInfo.push('Interim');
      }
      if (isEmergency) {
        extraInfo.push('Emergency');
      }
      if (extraInfo.length > 0) {
        type += ` (Limited - ${extraInfo.join(' - ')})`;
      } else {
        type += ` (Limited)`;
      }
    }

    return type;
    }


    get type(): string {
        if (!this.userData || !this.userData.type) {
            return 'N/A';
        }

        

        return this.userData.type;
    }

  formatAddress(address: any): string {
    if (!address) {
      return '-';
    }
    const { streetAddress, city, state, zipCode } = address;
    const parts = [
      streetAddress?.trim(),
      city?.trim(),
      state?.trim(),
      zipCode?.trim(),
    ].filter((part) => part && part !== "");
    return parts.length > 0 ? parts.join(", ") : 'N/A';
  }

  formatDate(dateString: string): string {
    if (!dateString) {
      return 'N/A';
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'N/A';
    }
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  editMatter() {
    if (this.isReadOnlyMode) {
      return;
    }
    const dialogRef = this.dialog.open(EditGuardMatterComponent, {
      width: '900px',
      data: {
        data: this.userData
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if(result.updated) {
        this.userData = result.updated;
        this.guardianService.setGuardianshipData(this.userData);
      }
    });
  }

}