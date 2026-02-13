import { AuthStrategyService } from 'src/services/auth-strategy.service';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import {
  PhoneNumberPipe,
  AddressPipe,
  TooltipDirective,
  ToastService,
  ConfimationModalComponent,
} from '@kingprobate/modules/shared/ui';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ApiService } from 'src/services/apiService.service';
import { AccountInfoModalComponent } from '../../common/account-info-modal/account-info-modal.component';
import { EditUserDetailsComponent } from '../../common/edit-user-modal/edit-user-details-component';
import { InviteUserModalComponent } from '../../common/invite-user-modal/invite-user-modal.component';
import { ORGANIZATION_MATTERS_QUERY_FETCH } from 'modules/matter/src/lib/GraphQL/queries';
import { AdminService } from 'modules/matter/src/lib/services/admin.service';
import { CardComponent } from 'modules/matter/src/lib/card/card.component';
import { LocationModalComponent } from 'modules/matter/src/lib/location-modal/location-modal.component';
import { AdminConfirmationComponent } from 'modules/matter/src/lib/admin-confirmation/admin-confirmation.component';
import { UPDATE_LOCATION_FETCH } from 'modules/matter/src/lib/GraphQL/mutation';
import { AccountInformationService } from '../../services/accountInformation.service';
import { catchError, finalize, of } from 'rxjs';

@Component({
  selector: 'kingprobate-account-information',
  standalone: true,
  imports: [
    CommonModule,
    AccountInfoModalComponent,
    EditUserDetailsComponent,
    IconsComponent,
    InviteUserModalComponent,
    AddressPipe,
    PhoneNumberPipe,
    TooltipDirective,
    CardComponent,
    MatDialogModule
  ],
  templateUrl: './account-information.component.html',
  styleUrls: ['./account-information.component.scss'],
})
export class AccountInformationComponent {
  showModal = false;
  locations = [];
  locationsUI = [];
  matterData: any = [];
  
  get currentAuthMode() {
    return this.authStrategy.getCurrentAuthMode();
  }
  isProfileDataLoading = false;
  profileData: any = {};

  constructor(
    private dialog: MatDialog,
    private adminService: AdminService,
    private toastService: ToastService,
    private _apiService: ApiService,
    private accountService: AccountInformationService,
    private authStrategy: AuthStrategyService
  ) { }
  
  ngOnInit(): void {
    const emailId = localStorage.getItem('emailId');
    if (emailId) {
      this.getDataByUseremailID(emailId);
    }
    this.loadLocationsManual();
  }
  getDataByUseremailID(id: string) {
    this.isProfileDataLoading = true;
    this.accountService.getAccountDetailsById(id).pipe(
      catchError(error => {
        this.toastService.error('Failed to load profile data. Please try again later.', 'Error');
        console.error('API Error:', error);
        return of(null);
      }),
      finalize(() => {
        this.isProfileDataLoading = false;
      })
    ).subscribe(data => {
      if (data && data.data && data.data.userById) {
        this.profileData = data.data.userById;
      } else {
        console.error('No user details found in response.');
      }
    });
  }
  loadLocationsManual() {
    const tenantId = localStorage.getItem('tenantId');
    if (!tenantId) {
      this.toastService.error('Something went wrong', 'Error');
      return;
    }
    const query = `query{
      locationList2(id: "${tenantId}"){
        address
        zipCode
        city
        state
        isPrimaryAddress
        locationName
        firmLocationId
        phoneNumber
        isActive
      }
    }`;
    this.adminService.getListByFetch(query).subscribe({
      next: (response) => {
        this.locations = response.data.locationList2.map((location: any) => ({
          ...location,
          formattedAddress: this.formatAddressCustom({
            address: location.address,
            city: location.city,
            state: location.state,
            zipCode: location.zipCode,
            county: location.county
          })
        }));
        this.locationsUI = this.reduceKeysWithPrimary(this.locations, [
          'locationName',
          'phoneNumber', 
          'formattedAddress',
          'isPrimaryAddress',
          'isActive',
        ]);
        this._apiService.setLoading(false);
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
        this._apiService.setLoading(false);
      },
    });
  }
  formatAddressCustom(params: {
    address?: string;
    streetAddress?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    county?: string;
  }): string {
    const { address, streetAddress, city, state, zipCode, county } = params;
    
    // Use address if provided, otherwise use streetAddress
    const street = address?.trim() || streetAddress?.trim();
    const cityTrimmed = city?.trim();
    const stateTrimmed = state?.trim();
    const zipTrimmed = zipCode?.trim();
    const countyTrimmed = county?.trim();
    
    // Build state and zip combination if both exist
    const stateZip = [stateTrimmed, zipTrimmed].filter(part => part).join(' ');
    
    // Combine all parts, filtering out empty values
    const parts = [street, cityTrimmed, stateZip, countyTrimmed].filter(part => part && part !== '');
    
    return parts.join(', ');
  }
  reduceKeysWithPrimary(
    arr: any[],
    keysToInclude: string[]
  ): any & { hasButtons: boolean } {
    const renamedKeys = ['title', 'primary', 'secondary', 'ternary'];
    const safeGet = (obj: any, key: string) => {
      return key
        .split('.')
        .reduce(
          (o, k) =>
            o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined,
          obj
        );
    };

    return arr.map((item: any) => {
      const obj: any = Object.create(null);
      keysToInclude.forEach((key, index) => {
        if (key === 'isActive' || key === 'isPrimaryAddress' || key === 'isPrimary') {
          obj[key] = item[key];
        } else if (typeof key === 'string') {
          const value = safeGet(item, key);
          if (value !== undefined && index < renamedKeys.length) {
            obj[renamedKeys[index]] = value;
          }
        }
      });
      return Object.freeze(obj);
    });
  }
  onMenuOptionSelected($event: any) {
    if($event.option.label === 'Delete' && $event.item.isPrimaryAddress) {
      return;
    }
    if($event.option.label === 'Delete') {
      let deleteData: any = {};
      deleteData['dataToEdit'] = this.locations[$event.index];
      this.openConfirmation($event.option.label, deleteData, $event.index, this.locations);
    }
    if($event.option.label === 'Set as Primary') {
      let editData: any = {};
      editData['dataToEdit'] = this.locations[$event.index];
      this.openConfirmation($event.option.label, editData, $event.index, this.locations);
    }
    if($event.option.label === 'Edit') {
      this.editItem($event.index);
    }
  }
  addItem() {
    let addData: any = {};
    addData['type'] = 'location';
    addData['locations'] = this.locations;
    this.openLocationModal('add', addData);
  }
  editItem(index: number) {
    const authMode = this.authStrategy.getCurrentAuthMode();
    let editData: any = {};
    editData['type'] = 'location';
    editData['dataToEdit'] = this.locations[index];
    editData['locations'] = this.locations;
    editData['authMode'] = authMode;
    this.openLocationModal('edit', editData);
  }
  deleteItem(index: number) {
    const locationToDelete: any = this.locations[index];
    const firmLocationDetailsId = locationToDelete['firmLocationId'];
    if (!firmLocationDetailsId) {
      this.toastService.error('Unable to delete location: ID not found', 'Error');
      return;
    }
    const authMode = this.authStrategy.getCurrentAuthMode();
    const manualPayload = {
        address: locationToDelete.address || '',
        city: locationToDelete.city || '',
        state: locationToDelete.state || '',
        firmLocation: locationToDelete.locationName || '',
        zipCode: locationToDelete.zipCode || '',
        phoneNumber: locationToDelete.phoneNumber || '',
        tenantId: localStorage.getItem('tenantId') || '',
        isPrimaryAddress: Boolean(locationToDelete.isPrimaryAddress),
        isActive: Boolean(locationToDelete.isActive),
        country: 'USA',
        firmLocationDetailsId: locationToDelete.firmLocationId || '',
        isDeleted: true,
        sourceType: authMode === 'manual' ? "NonSSO" : "SSO"
    };
    this.adminService.editLocationManual(manualPayload).subscribe({
        next: (response) => {
          if (response?.data?.editFirmLocation?.success) {
            this.toastService.success('Location updated successfully', 'Success');
            this.loadLocationsManual();
          } else {
            this.toastService.error(response?.data?.editFirmLocation?.message || 'Something went wrong', 'Error');
          }
        },
        error: (error) => {
          this.toastService.error('Failed to update location. Please try again.', 'Error');
          console.error('Edit location error:', error);
        }
    });
  }
  
  setAsPrimary(payload: any) {
    if(payload.isActive === false) {
      this.toastService.warning("Primary location must be active.", 'Warning', 4000);
      return;
    }
    const authMode = this.authStrategy.getCurrentAuthMode();
    
    if (authMode === 'manual' || authMode === 'sso') {
      // For manual users, use editLocationManual
      const firmLocationId = payload['firmLocationId'] ?? payload['iid'];
      const manualPayload = {
        address: payload.address || '',
        city: payload.city || '',
        state: payload.state || '',
        firmLocation: payload.locationName || '',
        zipCode: payload.zipCode || '',
        phoneNumber: payload.phoneNumber || '',
        tenantId: localStorage.getItem('tenantId') || '',
        isPrimaryAddress: true,
        isActive: Boolean(payload.isActive),
        country: 'USA',
        firmLocationDetailsId: firmLocationId ?? '',
        isDeleted: false,
        sourceType: authMode === 'manual' ? "NonSSO" : "SSO"
      };
      
      this._apiService.setLoading(true);
      this.adminService.editLocationManual(manualPayload).subscribe({
        next: (response) => {
          this._apiService.setLoading(false);
          if (response?.data?.editFirmLocation?.success) {
            this.toastService.success('Location updated successfully', 'Success');
            this.loadLocationsManual();
          } else {
            this.toastService.error(response?.data?.editFirmLocation?.message || 'Something went wrong', 'Error');
          }
        },
        error: (error) => {
          this._apiService.setLoading(false);
          this.toastService.error('Failed to update location. Please try again.', 'Error');
          console.error('Edit location error:', error);
        }
      });
    } else {
      // For SSO users, use same approach as edit functionality
      const ssoPayload = {
        id: payload.iid,
        siteName: payload.siteName,
        phoneNumber: payload.phoneNumber,
        streetAddress: payload.streetAddress,
        city: payload.city,
        state: payload.state,
        zipCode: payload.zipCode,
        isActive: payload.isActive,
        isPrimary: true,
        isDelete: false,
      };
      
      this._apiService.setLoading(true);
      this.adminService.updateLocation(UPDATE_LOCATION_FETCH, ssoPayload).subscribe({
        next: (response) => {
          this._apiService.setLoading(false);
          if (response.data.updateLocation.iid) {
            this.toastService.success('Location updated successfully', 'Success');
            this.loadLocationsManual();
          } else {
            this.toastService.error('Something went wrong', 'Error');
          }
        },
        error: (error) => {
          this._apiService.setLoading(false);
          this.toastService.error('Failed to update location. Please try again.', 'Error');
          console.error('Set primary location error:', error);
        }
      });
    }
  }
  openConfirmation(action: string, data: any, index: number, dataArr?: any) {
      const dialogRef = this.dialog.open(ConfimationModalComponent, {
        width: '480px',
        height: '300px',
        data: {
          action: action,
          data: {
            dataToEdit: data.dataToEdit,
          },
        },
      });
      dialogRef.afterClosed().subscribe((response) => {
        if (response && response.result) {
          if (response.action === 'Delete') {
            this.deleteItem(index);
            dialogRef.close();
          } else if (response.action === 'Set as Primary') {
            this.setAsPrimary(data.dataToEdit);
            dialogRef.close();
          }
        }
      });
  }
  openLocationModal(action: string, data: any) {
    const dialogRef = this.dialog.open(LocationModalComponent, {
      width: '900px',
      data: {
        action: action,
        data: data,
      },
      autoFocus: false,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result.added || result.updated) {
        this.loadLocationsManual();
      }
    });
  }
  /**
   * Method to display the modal when the "Edit" button is clicked.
   */
  edit(): void {
    this.showModal = true;
  }
  /**
   * Method to handle the updated data from the modal.
   * @param updatedData The updated form data from the modal.
   */
  onProfileUpdated(updatedData: any): void {
    this.profileData = updatedData;
    this.showModal = false;
  }
  /**
   * Method to close the modal, triggered by the modal's 'closed' event.
   */
  onModalClosed(): void {
    this.showModal = false;
  }

  // loadData() {
  //   this.adminService.getListByFetch(ORGANIZATION_MATTERS_QUERY_FETCH).subscribe({
  //     next: (response) => {

  //       // attorneys
  //       this.attorneys = response.data.attorneyList.nodes;
  //       this.setCount();
  //       this.attorneysUI = this.reduceKeys(this.attorneys, ['name', 'registrationNo', 'phoneNumber', 'address.streetAddress1', 'isActive']);
  //       const attorneyTable = this.reduceKeysWithOriginalKeys(this.attorneys, ['name', 'registrationNo', 'phoneNumber', 'address.streetAddress1', 'isActive']);
  //       this.attorneysTable.tableBody = attorneyTable;

  //       // locations
  //       this.locations = response.data.locationList;
  //       this.updateTab();
  //       this.setCount();
  //       this.primaryIndex = this.locations.findIndex((location: any) => location.isPrimary === true);
  //       this.locationsUI = this.reduceKeysWithPrimary(this.locations, ['siteName', 'phoneNumber', 'streetAddress', 'isPrimary', 'isActive']);
  //       const locationTable = this.reduceKeysWithOriginalKeys(this.locations, ['siteName', 'phoneNumber', 'streetAddress', 'isActive']);
  //       this.locationsTable.tableBody = locationTable;
  //       this._apiService.setLoading(false);
  //     },
  //     error: (error) => {
  //       this.toastService.error('Something went wrong', 'Error');
  //       this._apiService.setLoading(false);
  //     }
  //   });
  // }

  // addItem(type: string) {
  //   let addData: any = {};
  //   addData['type'] = type;
  //   addData['locations'] = this.locations;
  //   this.openLocationModal('add', addData);
  // }

  // openLocationModal(action: string, data: any) {
  //   const dialogRef = this.dialog.open(LocationModalComponent, {
  //     width: '900px',
  //     data: {
  //       action: action,
  //       data: data
  //     },
  //     autoFocus: false,
  //     disableClose: true
  //   });
  //   dialogRef.afterClosed().subscribe(result => {
  //     if (result.added || result.updated) {
  //       this.loadData();
  //     }
  //   });
  // }
}
