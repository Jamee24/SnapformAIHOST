import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SubHeaderComponent } from '../sub-header/sub-header.component';
import { CardComponent } from '../card/card.component';
import { FilterPipe, TableListingComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { AdminService } from '../services/admin.service';
import { JudgeModalComponent } from '../judge-modal/judge-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ORGANIZATION_MATTERS_QUERY_FETCH } from '../GraphQL/queries';
import { AdminConfirmationComponent } from '../admin-confirmation/admin-confirmation.component';
import { REASSIGN_ATTORNEY, UPDATE_JUDGE_FETCH, UPDATE_LOCATION_FETCH } from '../GraphQL/mutation';
import { CourtModalComponent } from '../court-modal/court-modal.component';
import { LocationModalComponent } from '../location-modal/location-modal.component';
import { AttorneyModalComponent } from '../attorney-modal/attorney-modal.component';
import { ApiService } from 'src/services/apiService.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, SubHeaderComponent, CardComponent, TableListingComponent, FilterPipe],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent2 implements OnInit {
  @ViewChild('subHeader') subHeader!: SubHeaderComponent;

  subHeaderConfig = {
    placeholder: 'Search by Name, Phone...',
    hasSearch: true,
    hasViewToggle: true,
  }
  symbolInfo: any = {
    field: 'phoneNumber',
  }
  activeView: 'grid' | 'table' = "grid";
  searchText: string = '';
  matterData: any = [];
  courts = [];
  courtsUI = [];
  attorneys = [];
  attorneysUI = [];
  locations = [];
  locationsUI = [];
  primaryIndex: any;
  judges = [];
  judgesUI = [];
  judgeMatters = [];
  judgesfilterKeys: string[] = ['title', 'secondary'];
  judgesTablefilterKeys: string[] = ['name', 'phoneNumber'];
  attorneyfilterKeys: string[] = ['title', 'secondary'];
  attorneyTablefilterKeys: string[] = ['name', 'phoneNumber'];
  courtsfilterKeys: string[] = ['title'];
  courtsTablefilterKeys: string[] = ['name'];
  locationfilterKeys: string[] = ['title', 'primary'];
  locationTablefilterKeys: string[] = ['siteName', 'phoneNumber'];
  attorneysFilterConfig = {
    searchText: this.searchText,
    filterKeys: this.attorneyTablefilterKeys
  };
  locationsFilterConfig = {
    searchText: this.searchText,
    filterKeys: this.locationTablefilterKeys
  };
  judgesFilterConfig = {
    searchText: this.searchText,
    filterKeys: this.judgesTablefilterKeys
  };
  courtsFilterConfig = {
    searchText: this.searchText,
    filterKeys: this.courtsTablefilterKeys
  };
  attorneysTable: any = {
    tableHeader: ['Name', 'Registration Number', 'Phone Number', 'Address', 'Status', 'Action'],
    tableBody: []
  }
  locationsTable: any = {
    tableHeader: ['Site Name', 'Phone Number', 'Address', 'Status', 'Action'],
    tableBody: []
  }
  judgesTable: any = {
    tableHeader: ['Judge Name', 'Email', 'Phone Number', 'Court', 'Matter', 'Action'],
    tableBody: this.judges
  }
  courtsTable: any = {
    tableHeader: ['Court Name', 'Address', 'Matter', 'Action'],
    tableBody: this.courts
  }
  tabs: any = [
    { id: 'locations', title: 'Location', disabled: false, tooltipMessage: '' },
    { id: 'attorneys', title: 'Attorney', disabled: false, tooltipMessage: 'An attorney cannot be added unless there is at least one location recorded in the system.' },
    //{ id: 'courts', title: 'Court' },
    //{ id: 'judges', title: 'Judges' }
  ];
  activeTab = this.tabs[0].id;

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private toastService: ToastService,
    private _apiService: ApiService
  ) { }

  ngOnInit(): void {
    this._apiService.setLoading(true);
    this.loadData();
  }
  
  loadData() {
    this.adminService.getListByFetch(ORGANIZATION_MATTERS_QUERY_FETCH).subscribe({
      next: (response) => {

        // attorneys
        this.attorneys = response.data.attorneyList.nodes;
        this.setCount();
        this.attorneysUI = this.reduceKeys(this.attorneys, ['name', 'registrationNo', 'phoneNumber', 'address.streetAddress1', 'isActive']);
        const attorneyTable = this.reduceKeysWithOriginalKeys(this.attorneys, ['name', 'registrationNo', 'phoneNumber', 'address.streetAddress1', 'isActive']);
        this.attorneysTable.tableBody = attorneyTable;
        
        // locations
        this.locations = response.data.locationList.map((location: any) => ({
          ...location,
          formattedAddress: this.formatAddressCustom({
            streetAddress: location.streetAddress,
            city: location.city,
            state: location.state,
            zipCode: location.zipCode,
            county: location.county
          })
        }));
        this.updateTab();
        this.setCount();
        this.primaryIndex = this.locations.findIndex((location: any) => location.isPrimary === true);
        this.locationsUI = this.reduceKeysWithPrimary(this.locations, ['siteName', 'phoneNumber', 'formattedAddress', 'isPrimary', 'isActive']);
        const locationTable = this.reduceKeysWithOriginalKeys(this.locations, ['siteName', 'phoneNumber', 'formattedAddress', 'isActive']);
        this.locationsTable.tableBody = locationTable;
        
        // judges
        //this.judges = response.data.judgesList.nodes;
        // this.setCount();
        //this.judgesUI = this.reduceKeys(this.judges, ['name', 'emailId', 'phoneNumber', 'isActive']);
        //const judgeTable = this.reduceKeysWithOriginalKeys(this.judges, ['name', 'emailId', 'phoneNumber', 'courtName', 'matterCount']);
        //this.judgesTable.tableBody = judgeTable;
        
        //// courts
        //this.courts = response.data.courtsList.nodes;
        // this.setCount();
        //let transformAddress = this.transformArray(this.courts);
        //this.courtsUI = this.reduceKeys(transformAddress, ['name', 'address']);
        //const courtTable = this.reduceKeysWithOriginalKeys(transformAddress, ['name', 'address', 'matterCount']);
        //this.courtsTable.tableBody = courtTable;
        this._apiService.setLoading(false);
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
        this._apiService.setLoading(false);
      }
    });
  }

  setCount() {
    this.tabs.map((tab: any) => {
      if(tab.id === 'attorneys') {
        tab['count'] = this.attorneys.length;
      } else if(tab.id === 'locations') {
        tab['count'] = this.locations.length;
      } else if(tab.id === 'judges') {
        tab['count'] = this.judges.length;
      } else {
        tab['count'] = this.courts.length;
      }
    });
  }

  updateTab() {
    this.tabs.map((tab: any) => {
      if(tab.id === 'attorneys') {
        tab.disabled = this.locations.length ? false : true;
      }
    });
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
    this.subHeader.resetInput();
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

  reduceKeys(
    arr: any[],
    keysToInclude: string[]
  ): any & { hasButtons: boolean } {
    const renamedKeys = ['title', 'primary', 'secondary', 'ternary'];
    const safeGet = (obj: any, key: string) => {
      return key.split('.').reduce((o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined), obj);
    };
    return arr.map((item: any) => {
      const obj: any = Object.create(null);
      keysToInclude.forEach((key, index) => {
        if (key === 'isActive') {
          obj['isActive'] = item[key];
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

  reduceKeysWithPrimary(
    arr: any[],
    keysToInclude: string[]
  ): any & { hasButtons: boolean } {
    const renamedKeys = ['title', 'primary', 'secondary', 'ternary'];
    const safeGet = (obj: any, key: string) => {
      return key.split('.').reduce((o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined), obj);
    };
  
    return arr.map((item: any) => {
      const obj: any = Object.create(null);
      keysToInclude.forEach((key, index) => {
        if (key === 'isActive' || key === 'isPrimary') {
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

  reduceKeysWithOriginalKeys(
    arr: any[],
    keysToInclude: string[]
  ): any & { hasButtons: boolean } {
    const safeGet = (obj: any, key: string) => {
      return key.split('.').reduce((o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined), obj);
    };
  
    return arr.map((item: any) => {
      const obj: any = Object.create(null);
  
      keysToInclude.forEach((key: any) => {
        if (key === 'isActive') {
          obj['isActive'] = item[key];
        } else if (typeof key === 'string') {
          const value = safeGet(item, key);
          obj[key] = value;
        } else if (Object.prototype.hasOwnProperty.call(item, key)) {
          obj[key] = item[key];
        }
      });
  
      return Object.freeze({ ...obj, hasButtons: true });
    });
  }

  convertKeysToString<T>(arr: T[], keys: keyof T | (keyof T)[]): T[] {
    const keysArray = Array.isArray(keys) ? keys : [keys];
    return arr.map((item: any) => {
      const newItem = { ...item };
      keysArray.forEach(key => {
        if (key in newItem) {
          newItem[key] = String(newItem[key]);
        }
      });
      return newItem;
    });
  }

  handleViewChange(view: any) {
    this.activeView = view;
  }

  handleInputChange(value: any) {
    // filter logic here
    this.searchText = value;
    this.judgesFilterConfig.searchText = value;
    this.courtsFilterConfig.searchText = value;
    this.attorneysFilterConfig.searchText = value;
    this.locationsFilterConfig.searchText = value;
  }

  formatPhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      throw new Error('Invalid phone number. Please provide a 10-digit phone number.');
    }
    const areaCode = cleaned.slice(0, 3);
    const centralOfficeCode = cleaned.slice(3, 6);
    const lineNumber = cleaned.slice(6);
    return `(${areaCode}) ${centralOfficeCode}-${lineNumber}`;
  }

  transformArray(inputArray: any) {
    return inputArray.map((item: any) => {
      const { iid, name, isActive, matterCount, address } = item;
      const addressParts = [
        address.streetAddress1 ? address.streetAddress1.replace(/,\s*$/, '') : null,
        address.city,
        address.state,
        address.country,
        address.zipCode
      ].filter(part => part);
      const addressString = addressParts.join(', ');
      return {
        iid,
        name,
        isActive,
        matterCount,
        address: addressString
      };
    });
  }

  formatPhoneNumbersInArray(arr: any) {
    return arr.map((item: any) => {
      if (item.phoneNumber) {
        item.phoneNumber = this.formatPhoneNumber(item.phoneNumber);
      }
      return item;
    });
  }

  editItem(index: number, type: string) {
    let editData: any = {};
    if(type === 'judge') {
      editData['type'] = type
      editData['dataToEdit'] = this.judges[index];
      editData['judges'] = this.judges;
      editData['courts'] = this.courts;
      this.openJudgeModal('edit', editData);
    } else if(type === 'attorney') {
      editData['type'] = type
      editData['dataToEdit'] = this.attorneys[index];
      editData['attorneys'] = this.attorneys;
      this.openAttorneyModal('edit', editData);
    } else if(type === 'location') {
      editData['type'] = type
      editData['dataToEdit'] = this.locations[index];
      editData['locations'] = this.locations;
      this.openLocationModal('edit', editData);
    } else {
      editData['type'] = type
      editData['dataToEdit'] = this.courts[index];
      editData['courts'] = this.courts;
      this.openCourtModal('edit', editData);
    }
  }

  deleteItem(index: number, type: string) {
    let deleteData: any = {};
    if(type === 'judge') {
      deleteData['dataToEdit'] = this.judges[index];
      this.removeJudge('delete', deleteData, index);
    } else if(type === 'attorney') {
      deleteData['type'] = type;
      deleteData['dataToEdit'] = this.attorneys[index];
      deleteData['associatedData'] = [];
      deleteData['dependent'] = 'matter';
      this.openConfirmation('delete', deleteData, index, this.attorneys);
    } else if(type === 'location') {
      deleteData['type'] = type;
      deleteData['dataToEdit'] = this.locations[index];
      if(deleteData['dataToEdit'].isPrimary) {
        this.toastService.warning('Cannot delete the primary location. Please set another location as primary before deleting.', 'Warning', 4000);
        return;
      }
      deleteData['associatedData'] = [];
      deleteData['dependent'] = 'attorney';
      this.openConfirmation('delete', deleteData, index, this.locations);
    } else {
      deleteData = this.courts[index];
    }
  }
  
  addItem(type: string) {
    let addData: any = {};
    if(type === 'judge') {
      addData['type'] = type;
      addData['judges'] = this.judges;
      addData['courts'] = this.courts;
      this.openJudgeModal('add', addData);
    } else if(type === 'attorney') {
      addData['type'] = type;
      addData['attorneys'] = this.attorneys;
      this.openAttorneyModal('add', addData);
    } else if(type === 'location') {
      addData['type'] = type;
      addData['locations'] = this.locations;
      this.openLocationModal('add', addData);
    } else {
      addData['type'] = type;
      addData['courts'] = this.courts;
      this.openCourtModal('add', addData);
    }
  }

  openAttorneyModal(action: string, data: any) {
    const dialogRef = this.dialog.open(AttorneyModalComponent, {
      width: '900px',
      data: {
        action: action,
        data: data
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.added || result.updated) {
        this.loadData();
      }
    });
  }

  openLocationModal(action: string, data: any) {
    const dialogRef = this.dialog.open(LocationModalComponent, {
      width: '900px',
      data: {
        action: action,
        data: data
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.added || result.updated) {
        this.loadData();
      }
    });
  }

  openCourtModal(action: string, data: any) {
    const dialogRef = this.dialog.open(CourtModalComponent, {
      width: '900px',
      data: {
        action: action,
        data: data
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.added || result.updated) {
        this.loadData();
      }
    });
  }

  openJudgeModal(action: string, data: any) {
    const dialogRef = this.dialog.open(JudgeModalComponent, {
      width: '900px',
      data: {
        action: action,
        data: data
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.added || result.updated) {
        this.loadData();
      }
    });
  }

  openConfirmation(action: string, data: any, index: number, dataArr: any) {
    if(action === 'delete') {
      const dialogRef = this.dialog.open(AdminConfirmationComponent, {
        width: '900px',
        data: {
          action: action,
          data: {
            type: data.type,
            dataToEdit: data.dataToEdit,
            associatedData: data.associatedData,
            dependent: data.dependent
          }
        }
      });
      dialogRef.afterClosed().subscribe(response => {
        if (response.result) {
          this.matterData = response.reassignedData;
          const dataToDelete: any = dataArr[index]
          this.createPayload(dataToDelete, data.type);
          // const payload = {
          //   id: data.iid,
          //   court_Id: data.court_Id,
          //   emailId: data.emailId,
          //   isActive: data.isActive,
          //   isDelete: true,
          //   name: data.name,
          //   phoneNumber: data.phoneNumber,
          //   registrationNumber: data.registrationNumber
          // };
          // this.deleteSubmit(payload);
        }
      })
    }
  }

  createPayload(data: any, type: string) {
    if(type === 'location') {
      const payload = {
        id: data.iid,
        siteName: data.siteName,
        phoneNumber: data.phoneNumber,
        streetAddress: data.streetAddress,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        isActive: data.isActive,
        isDelete: true
      };
      this.deleteLocation(payload);
    } else if(type === 'attorney') {
      const payload = {
        ...data,
        id: data.iid,
        isDelete: true
      };
      delete payload.iid;
      this.deleteAttorney(payload);
    }
  }

  removeJudge(action: string, data: any, index: number) {
    if(action === 'delete') {
      const dialogRef = this.dialog.open(AdminConfirmationComponent, {
        width: '900px',
        data: {
          action: action,
          type: 'judge',
          data: {
            dataToEdit: data.dataToEdit,
            judges: this.judges
          }
        }
      });
      dialogRef.afterClosed().subscribe(response => {
        if (response.result) {
          this.matterData = response.reassignedAttorney;
          const data: any = this.judges[index]
          const payload = {
            id: data.iid,
            court_Id: data.court_Id,
            emailId: data.emailId,
            isActive: data.isActive,
            isDelete: true,
            name: data.name,
            phoneNumber: data.phoneNumber,
            registrationNumber: data.registrationNumber
          };
          this.deleteSubmit(payload);
        }
      })
    }
  }

  deleteAttorney(payload: any) {
    this.adminService.updateAttorney(REASSIGN_ATTORNEY, payload, this.matterData).subscribe({
      next: (response) => {
        if (response.data.updateAttorney.status) {
          this.toastService.success('Attorney deleted successfully', 'Success');
          this.loadData();
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  deleteLocation(payload: any) {
    // matterData scenario is not consider for now
    this.adminService.updateLocation(UPDATE_LOCATION_FETCH, payload).subscribe({
      next: (response) => {
        if (response.data.updateLocation.iid) {
          this.toastService.success('Location deleted successfully', 'Success');
          this.loadData();
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  deleteSubmit(payload: any) {
    this.adminService.updateJudge(UPDATE_JUDGE_FETCH, payload, this.matterData).subscribe({
      next: (response) => {
        if (response.data.updateJudge.status) {
          this.toastService.success('Judge deleted successfully', 'Success');
          this.loadData();
        } else {
          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

}