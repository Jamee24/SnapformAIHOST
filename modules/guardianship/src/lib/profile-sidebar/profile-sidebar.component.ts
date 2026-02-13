import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ColorSchemeDirective, ToastService } from '@kingprobate/modules/shared/ui';
import { GuardConfirmationComponent } from '../guard-confirmation/guard-confirmation.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { GuardianshipService } from '../guardianship.service';
import { UPDATE_GUARDIANSHIP_MATTER } from 'modules/matter/src/lib/GraphQL/mutation';
import { EditGuardClientComponent } from '../edit-guard-client/edit-guard-client.component';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'app-profile-sidebar',
  standalone: true,
  imports: [CommonModule, ColorSchemeDirective, MatDialogModule],
  templateUrl: './profile-sidebar.component.html',
  styleUrls: ['./profile-sidebar.component.scss'],
})
export class ProfileSidebarComponent {
  @Input() userData: any;
  randomIndex!: number;
  isReadOnlyMode: boolean = false;

  constructor(
    private router: Router,
    private dialog: MatDialog,
    private guardianService: GuardianshipService,
    private toastService: ToastService,
    private currentUserService: CurrentUserService
  ) {}

  ngOnInit() {
    this.randomIndex = this.getRandomIndex();
    
    // Subscribe to read-only mode changes
    this.currentUserService.user$.subscribe(user => {
      this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
    });
  }

  goBack() {
    this.router.navigate([`/guardianship`]);
  }

  onCloseMatter() {
    if (this.isReadOnlyMode) {
      return;
    }
    const dialogRef = this.dialog.open(GuardConfirmationComponent, {
      width: '480px',
      data: {
        data: this.userData
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.status) {
        this.updateGuardianshipMatter(result.status);
      }
    });
  }

  onClientEdit() {
    if (this.isReadOnlyMode) {
      return;
    }
    const dialogRef = this.dialog.open(EditGuardClientComponent, {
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

  updateGuardianshipMatter(status: string) {
    let payload = {
      guardianshipType: this.userData.guardianshipType,
      accountingSurveyFillingDate: this.userData.accountingSurveyFillingDate,
      status: status,
      openingSurveyFillingDate: this.userData.openingSurveyFillingDate,
      inventorySurveyFillingDate: this.userData.inventorySurveyFillingDate,
      matterName: this.userData.matterName,
      isArchive: this.userData.isArchive,
      attorneyId: this.userData.attorneyId,
      courtId: this.userData.courtId,
      guardianshipId: this.userData.guardianshipId,
      postOffice: this.userData.postOffice,
      clientFirstName: this.userData.client.firstName,
      clientLastName: this.userData.client.lastName,
      clientMiddleName: this.userData.client.middleName,
      city: this.userData.client.city,
      primaryPhoneNumber: this.userData.client.primaryPhoneNumber,
      country: this.userData.client.country,
      emailAddress: this.userData.client.emailAddress,
      streetAddress: this.userData.client.streetAddress,
      state: this.userData.client.state,
      zipCode: this.userData.client.zipCode,
      county: this.userData.client.county,
      wardFirstName: "",
      wardLastName: "",
      wardMiddleName: "",
      wardCity: "",
      wardPhoneNumber: "",
      wardCountry: "",
      wardCounty: "",
      wardEmailId: "",
      wardStreetAddress: "",
      wardState: "",
      wardZipCode: "",
      createdOn: this.userData.createdOn,
      uploadedOn: this.userData.uploadedOn,
      stage: this.userData.stage,
      stageStatus: this.userData.stageStatus,
      judgeId: this.userData.judgeId,
      dateOfBirth: this.userData.dateOfBirth,
      dateOfDeath: this.userData.dateOfDeath,
      isEmergency: this.userData.isEmergency,
      isInterim: this.userData.isInterim,
      isLimited: this.userData.isLimited,
      id: this.userData.iid,
      matterId: ""
    }
    this.guardianService.updateGuardianship(UPDATE_GUARDIANSHIP_MATTER, payload).subscribe({
      next: (response) => {
        if(response?.data?.updateGuardianship) {
          this.userData.status = response?.data?.updateGuardianship.status;
          this.guardianService.setGuardianshipData(response?.data?.updateGuardianship);
          this.toastService.success('Matter Updated Successfully', 'Success');
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      }, 
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  getAvatarLetters(name: string) {
    if (!name.trim()) {
      return '';
    }
    const nameParts = name.split(' ');
    if (nameParts.length === 1) {
      return nameParts[0].charAt(0).toUpperCase();
    } else {
      const initials = `${nameParts[0].charAt(0).toUpperCase()}${nameParts[nameParts.length - 1].charAt(0).toUpperCase()}`;
      return initials;
    }
  }

  formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    const cleaned = ('' + phone).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { month: '2-digit', day: '2-digit', year: 'numeric' } as const;
    return date.toLocaleDateString('en-US', options).replace(/,/g, '');
  }

  getRelativeTime(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const now = new Date();
    const diffInTime = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInTime / (1000 * 3600 * 24));  
  
    if (diffInDays === 0 || diffInDays < 0) { // Handle small negative values
      return 'Today';
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else {
      return `${diffInDays} days ago`;
    }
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
    return parts.length > 0 ? parts.join(", ") : '-';
  }

  getRandomIndex() {
    return Math.floor(Math.random() * 5);
  }

}