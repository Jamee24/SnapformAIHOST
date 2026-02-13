import { Component, Input, OnInit , Inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GraphQlService } from '../../GraphQL/graphql.service';
import { ApiService } from 'src/services/apiService.service';
import { ALL_ATTORNEY_QUERY, matterListBelongAttorneyFetch } from '../../GraphQL/queries';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { UPDATE_ATTORNEY_FETCH, UPDATE_ATTORNEY_IN_MATTER_FETCH } from '../../GraphQL/mutation';
import { AttorneySelectedData, MatterData, MatterDataInput} from 'modules/add-matter/src/lib/matterModel';
import { mode } from 'd3';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss'],
  standalone: true,
  imports: [ CommonModule, MatFormFieldModule, MatSelectModule,FormsModule, ReactiveFormsModule ]
})
export class ConfirmationComponent implements OnInit {
  
  [x: string]: any;
  isDropdownOpen:boolean []= [];
  public matterListBelongAttorneyList: any = [];
  updateAttorneyInMatterList: MatterDataInput[] = [];
  public attorneyListSelect:any = []
  selectedAttorneyId: any; 
  selectedAttorneyNameMap: Map<number, string> = new Map<number, string>(); // Map to store selected attorney names for each row
  name: string = '';
  toast!: any;
  selectedAttorneys: string[] = [];
  isLoading: boolean = true;
  reassignedAttorney: MatterData[] = [];
  isDisabled: boolean = true;

  constructor(
    private dialogRef: MatDialogRef<ConfirmationComponent>,
    private _graphQlService: GraphQlService,
    private _apiService: ApiService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private toastr: ToastrService,  
  ) { }

  ngOnInit(): void {
    this.name = this.data.name || this.data.siteName;
    this.loadData();
  }

  async loadData() {
    this.isLoading = true;
    try {
      await this.getMatterListBelongAttorneyFetch(this.data.iid);
      await this.getAttorneyByFetch();
    } finally {
      this.isLoading = false;
    }
  }

  onAttorneyChange(attorney: any, item: any) {
      if (attorney && attorney.isActive) {
        this.reassignedAttorney.push({ matterId: item.id, attorneyId: attorney.iid });
        this.selectedAttorneys.push(attorney);
        console.log(this.reassignedAttorney);
        console.log(this.matterListBelongAttorneyList);
        console.log(this.attorneyListSelect);
        this.checkAllSelected()
      } else {
        this.toastr.error('Attorney is inactive!!', 'Error');
      }
  }

  checkAllSelected() {
    if(this.matterListBelongAttorneyList.length) {
      if(this.selectedAttorneys.length === this.matterListBelongAttorneyList.length) {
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

  toggleDropdown(i: number) {
    this.isDropdownOpen.fill(false); // Close all dropdowns
    this.isDropdownOpen[i] = true; // Open the dropdown for the specified index
  }

       //   ================================================confirmation inactive starts================================

    async getMatterListBelongAttorneyFetch(id: string | null) {
        
      const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
          method: 'POST',
          headers: {
              'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
          },
          body: JSON.stringify({
              query: matterListBelongAttorneyFetch,
              variables: {
                  attorneyId: id,
              },
              
          })
      })
      const rsponseBody = await response.json();
      this._apiService.setLoading(true)
      this.matterListBelongAttorneyList = rsponseBody.data.matterListBelongAttorney.matters;
      this.matterListBelongAttorneyList = this.matterListBelongAttorneyList.filter((matter: any) => matter.stageStatus !== 'Completed');       
      this.matterListBelongAttorneyList.length ? this.isDisabled = true : this.isDisabled = false;
      setTimeout(() => {
          this._apiService.setLoading(false)
      }, 2000)
      return rsponseBody.data;


  }




  async getAttorneyByFetch() {
    const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
      },
      body: JSON.stringify({
        query: ALL_ATTORNEY_QUERY
      })
    })
    const rsponseBody = await response.json();
    this.attorneyListSelect = rsponseBody.data.attorneyList.nodes;
    this.attorneyListSelect = this.attorneyListSelect.filter((attorney: any) => attorney.iid !== this.data.iid);
  }

// =========================================upadte attorney in matter=======================

async onSubmit(): Promise<void> {
  // let abc= new updateAttorneyInMatter();
 
  var mattersModel = this.getModelBinding();
  
  
    const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
        method: 'POST',
        headers: {
            'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
        },
        body: JSON.stringify({
            query: UPDATE_ATTORNEY_IN_MATTER_FETCH,
            variables: {
                model: mattersModel,
            },
        })
    });
    const rsponseBody = await response.json();
    if (rsponseBody.data.updateAttorneyInMatter != null) {
        this.toast = {
            message: 'Attorney Updated Successfully!!',
            title: 'Created',
            type: "s",
            ic: {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig,
        };
        this.toastr.success(
            this.toast.message,
            this.toast.title,
            this.toast.ic,
        );
        this.closeDialog()
        
}
}



getModelBinding(): MatterDataInput[] {
  let model = new MatterDataInput();

  this.matterListBelongAttorneyList.forEach((x:any, index:number)=>{

    model = new MatterDataInput();
    model.matterId = x.matterId
    model.matterName = x.matterName
    model.attorneyId= this.attorneyListSelect[index].iid;
    model.id=x.id;
  
    this.updateAttorneyInMatterList.push(model)

  

  })

  return this.updateAttorneyInMatterList;
  
}



// =========================================upadte attorney in matter=======================





// selectAttorney(index: number, id: any, name: string) {
//   this.selectedAttorneyId = id;
//   if (name === "Philip A. King") {
//     // Display an error message
//     this.toast = {
//       message: 'Philip A King is not available for selection!!',
//       title: 'Already exists',
//       type: "s",
//       ic: {
//           timeOut: 2500,
//           closeButton: true,
//       } as IndividualConfig,
//   };
//   this.toastr.error(
//       this.toast.message,
//       this.toast.title,
//       this.toast.ic,
//   );
    
//     return; // Optionally, you can return or perform other actions here
//   }
  
//   while (this.selectedAttorneys.length <= index) {
//     this.selectedAttorneys.push(""); // Fill in missing indices with null or another placeholder
//   }
  
//   let selectedAttorneyData = new AttorneySelectedData();
//   selectedAttorneyData.attorneyId = id;
//   selectedAttorneyData.attorneyName = name;
    

//   this.selectedAttorneyNameMap.set(index, name); // Update the selected attorney name for the corresponding index

//   this.selectedAttorneys[index] = name;
 
//   // Optionally, you can close the dropdown if needed
//   this.isDropdownOpen[index] = false;
// }







  //   ================================================confirmation inactive ends================================

  // selectAttorney(attorney: any, index: number) {
  //   this.selectedAttorney = attorney.name;
  //   this.isDropdownOpen[index] = false;
  // }

  handleSuccess() {
    if(!this.isDisabled) {
      this.dialogRef.close({ result: true, reassignedAttorney: this.reassignedAttorney });
    } else {
      this.toastr.error('Please select an attorney for all matters', 'Error');
    }
  }

  handleFail() {
    this.dialogRef.close({ result: false });
  }

}