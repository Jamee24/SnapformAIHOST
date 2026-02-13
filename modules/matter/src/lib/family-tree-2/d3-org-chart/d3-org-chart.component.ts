
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @angular-eslint/use-lifecycle-interface */
import {
    OnChanges,
    Component,
    OnInit,
    Input,
    ViewChild,
    ElementRef
} from "@angular/core";
import { OrgChart } from 'd3-org-chart';
import * as d3 from "d3";
import { FAMILY_TREE_DATA_FETCH } from "../../GraphQL/queries";
import { ApiService } from "../../../../../../src/services/apiService.service";
import { SidebarService } from "../../services/sidebar.service";
import * as jspdf from 'jspdf';
import { FamilyTreeComponent } from "../../family-tree/family-tree.component";

@Component({
    selector: "app-d3-org-chart",
    standalone: true,
    templateUrl: "./d3-org-chart.component.html",
    styleUrls: ["./d3-org-chart.component.scss"],
    imports:[FamilyTreeComponent]
})
export class D3OrgChartComponent implements OnInit, OnChanges {
    @ViewChild("chartContainer")
    chartContainer!: ElementRef;
    @Input() data: any | undefined;
    chart: any;
    dataArray: any[];
    dataArray1: any[];
    isSpoursePresent: boolean;
    constructor(private _apiService: ApiService, private _sideBaseService: SidebarService,) {
        this.dataArray = [];
        this.dataArray1 = [];
        console.log("");
        this.isSpoursePresent = true;
    }

    ngOnInit() {
        window.scrollTo(0, document.body.scrollHeight);
        this.getLegalFormDataByFetch();
        console.log("");
    }

    colorSchemes = [
        { borderColor: '#712D9F', backgroundColor: '#F6EFFB', textColor: '#712D9F' },
        { borderColor: '#0D99FF', backgroundColor: '#F1F9FF', textColor: '#0D99FF' },
        { borderColor: '#FFAD0A', backgroundColor: '#FFF7E7', textColor: '#FFAD0A' },
        { borderColor: '#CC8A08', backgroundColor: '#FFF7E7', textColor: '#CC8A08' },


        // Add more color schemes as needed
    ];

    getColorScheme(index: number): { borderColor: string, backgroundColor: string, textColor: string } {
        // Select color scheme based on the index
        return this.colorSchemes[index % this.colorSchemes.length];
    }

    ngAfterViewInit() {
        if (!this.chart) {
            this.chart = new OrgChart();
        }
        this.updateChart();
    }

    ngOnChanges() {
        ``
        //this.updateChart();
    }
    updateChart() {

        if (this.data == undefined) {
            return;
        }
        if (!this.data) {
            return;
        }
        if (!this.chart) {
            return;
        }

        const self = this;
        this.chart = new OrgChart()
            .container('.chart-container')
            .data(this.dataArray)
            .nodeId((dataItem: any) => dataItem.id)
            .parentNodeId((dataItem: any) =>
                dataItem.parentId
            )
            .rootMargin(100)
            .nodeWidth((d) => 270)
            .childrenMargin((d) => 130)
            .compactMarginBetween((d) => 75)
            .compactMarginPair((d) => 80)
            .nodeContent(function (d: any, i: any, arr: any, state: any) {
                const colors = [
                    '#6E6B6F',
                    '#18A8B6',
                    '#F45754',
                    '#96C62C',
                    '#BD7E16',
                    '#802F74',
                ];
                const color = colors[d.depth % colors.length];
                const outsideCircleDim = 70;

                const colorScheme = self.getColorScheme(i);
                return `

                <style>

                .chart-container{
                    background-color: #FBFBFB !important;
                    padding-top:20px;
                }
            
                .card{
                    width: 230px !important;
                    background-color: #FFF !important;
                    // border:2px solid #E1E3E5 !important;
                    border-radius:8px !important;
                    // padding:8px 12px 16px 12px !important;
                    box-shadow: rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px !important;

                  }
                  .card > div{
                     padding:8px 12px 16px 12px !important;
                  }

                  .card-spourse{
                    width: 230px !important;
                    background-color: #FFF !important;
                    // border:2px solid #E1E3E5 !important;
                    border-radius:8px !important;
                    padding:8px 12px 16px 12px !important;
                    box-shadow: rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px !important;
                  }
                  
                .nodes-wrapper g:first-child foreignObject .node-foreign-object-div{
                      margin-left:-122px !important;
                  }
                </style>
               
                
                    
                <div class="main" style="position:absolute;width:${d.width * 2}px;">

                <div>
                 <div class="card" style="visibility:${d.data.isVisible};display:${d.data.isFatherPresent};top:${outsideCircleDim / 2 - 180}px;position:absolute;width:${d.width}px;left:${d.data.fatherPostion}">
                      <div style="text-align:center;font-size:16px; display: flex; align-items: center; justify-content: flex-start;gap: 9px;">
                          
                          <button type="button" class="h-8 justify-start items-center gap-2 inline-flex relative text-left">
                                  <div class="w-8 h-8 p-2.5 rounded-[100px] border flex-col justify-center items-center gap-2.5 inline-flex" style="background-color: ${colorScheme.backgroundColor} !important; border: 1px solid ${colorScheme.borderColor} !important; color: ${colorScheme.textColor} !important;"   >
                                      <div class="text-center text-xs font-medium capitalize leading-tight"   >
                                      ${d.data.fatherDetails != null ? d.data.fatherDetails.initials : ""}
                                        
                                      </div>
                                      </div>
                                </button>
                        
                         <div style="text-align:left;padding-top:10px;font-size:16px">
                         <h2 style="font-size:14px!important; font-weight:600 !important; line-height:28px !important ">
                            ${d.data.fatherDetails != null ? d.data.fatherDetails.parentName : ""} 
                        </h2>

                        <div style="display:flex;align-items: center;justify-content: center;gap: 5px; font-size:12px; font-weight:400; color:#2E4360">
                           Father
                        </div> 

                     </div>
                      </div>
                   </div>

                   <div class="card" style="display:${d.data.isMotherPresent};top:${outsideCircleDim / 2 - 180}px;position:absolute;width:${d.width}px;left:${d.data.motherPosition}">
                      <div style="text-align:center;font-size:16px; display: flex; align-items: center; justify-content: flex-start;gap: 9px;">
                          
                          <button type="button" class="h-8 justify-start items-center gap-2 inline-flex relative text-left">
                                  <div class="w-8 h-8 p-2.5 rounded-[100px] border flex-col justify-center items-center gap-2.5 inline-flex" style="background-color: ${colorScheme.backgroundColor} !important; border: 1px solid ${colorScheme.borderColor} !important; color: ${colorScheme.textColor} !important;"   >
                                      <div class="text-center text-xs font-medium capitalize leading-tight"   >
                                      ${d.data.motherDetails != null ? d.data.motherDetails.initials : ""}
                                        
                                      </div>
                                      </div>
                                </button>
                        
                         <div style="text-align:left;padding-top:10px;font-size:16px">
                         <h2 style="font-size:14px!important; font-weight:600 !important; line-height:28px !important ">
                            ${d.data.motherDetails != null ? d.data.motherDetails.parentName : ""} 

                        </h2>
                        
                        <div style="display:flex;align-items: center;justify-content: center;gap: 5px; font-size:12px; font-weight:400; color:#2E4360">
                           Mother
                        </div> 

                     </div>
                      </div>
                 
                   </div>
                   <div style="display:${d.data.isMotherPresent};border-bottom:4px solid #E4E2E9;width:80px;margin-left:61px;margin-top:-100px;color:#cccccc;backgroud-color:#EAECEF"></div>
                   <div style="display:${d.data.isMotherPresent};border-right:4px solid #E4E2E9;width:130px;margin-left:-50px;margin-top:0px;height:180px"></div>

                   <div style="display:${d.data.isOnlyFatherPresent};border-right:4px solid #E4E2E9;width:130px;margin-left:-50px;margin-top:-140px;height:180px"></div>
                   </div>
                   <div class="card" style="top:${outsideCircleDim / 2 - 10}px;position:absolute;width:${d.width}px">
                      <div style="text-align:center;font-size:16px; display: flex; align-items: center; justify-content: flex-start;gap: 9px;">
                          
                          <button type="button" class="h-8 justify-start items-center gap-2 inline-flex relative text-left">
                                  <div class="w-8 h-8 p-2.5 rounded-[100px] border flex-col justify-center items-center gap-2.5 inline-flex" style="background-color: ${colorScheme.backgroundColor} !important; border: 1px solid ${colorScheme.borderColor} !important; color: ${colorScheme.textColor} !important;"   >
                                      <div class="text-center text-xs font-medium capitalize leading-tight"   >
                                      ${d.data.initials}
                                        
                                      </div>
                                      </div>
                                </button>
                        
                         <div style="text-align:left;padding-top:10px;font-size:16px">
                         <h2 style="font-size:14px!important; font-weight:600 !important; line-height:28px !important ">
                            ${d.data.name} 

                        </h2>
                        
                        <div style="display:flex;align-items: center;justify-content: center;gap: 5px; font-size:12px; font-weight:400; color:#2E4360">
                           ${d.data.relationship} ${d.data.age} <span style="display:${d.data.isMinorPresent}">(Minor)</span>
                        </div> 

                        <span style="display:${d.data.isCustodianPresent}; position: absolute;right: 12px;top: 8px;">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M18.489 8.9511C18.479 8.6461 18.4698 8.3461 18.464 8.05443C18.4432 7.09193 17.6465 6.30859 16.6865 6.30859C15.7173 6.30859 14.9198 7.09776 14.9082 8.06943C14.9023 8.7161 14.8915 9.27777 14.8773 9.76444C14.2273 9.7261 13.6065 9.8736 13.0515 10.2186C11.9807 10.8828 11.4273 12.0769 11.279 12.8953C11.1073 13.8269 11.0948 16.5519 11.1007 17.2311C11.104 17.5744 11.3832 17.8503 11.7257 17.8503H11.7315C12.0765 17.8469 12.354 17.5644 12.3507 17.2194C12.339 15.9544 12.389 13.7678 12.5082 13.1203C12.6198 12.5078 13.0348 11.7003 13.7115 11.2811C14.0498 11.0703 14.4232 10.9828 14.824 11.0103C14.8032 11.3386 14.7807 11.5553 14.7598 11.6336C14.584 12.2044 14.3865 12.6428 13.9915 12.9253C13.7107 13.1253 13.6448 13.5161 13.8457 13.7961C14.0457 14.0769 14.4357 14.1436 14.7173 13.9419C15.4407 13.4261 15.749 12.6711 15.9548 12.0003C16.0982 11.5319 16.1448 9.61027 16.1582 8.08276C16.1615 7.79359 16.3982 7.55859 16.6865 7.55859C16.9715 7.55859 17.2082 7.79276 17.214 8.07943C17.2198 8.3761 17.229 8.6811 17.2398 8.99194C17.2907 10.5136 17.3423 12.0869 16.9123 13.3978C16.4698 14.7528 15.5823 15.8936 14.4132 16.6086C14.119 16.7886 14.0273 17.1736 14.2065 17.4686C14.3248 17.6611 14.5298 17.7669 14.7407 17.7669C14.8515 17.7669 14.9648 17.7378 15.0665 17.6753C16.4882 16.8044 17.5665 15.4236 18.1007 13.7861C18.599 12.2661 18.5407 10.5044 18.489 8.9511Z" fill="#68717C"/>
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M7.7414 10.2178C7.18556 9.87445 6.56556 9.72695 5.91806 9.76445C5.90473 9.28612 5.89306 8.72862 5.88556 8.06859C5.8764 7.09776 5.0789 6.30859 4.1089 6.30859C3.14723 6.30859 2.35057 7.09193 2.33223 8.05443C2.3264 8.34445 2.3164 8.64195 2.30723 8.94612C2.25473 10.5011 2.1964 12.2636 2.6939 13.7853C3.23057 15.4245 4.30806 16.8053 5.7289 17.6745C5.83056 17.737 5.9439 17.767 6.05473 17.767C6.26556 17.767 6.47056 17.6611 6.58806 17.4678C6.76806 17.1736 6.6764 16.7886 6.3814 16.6086C5.2139 15.8945 4.3264 14.7528 3.88223 13.3961C3.45307 12.0845 3.50473 10.5103 3.5564 8.98695C3.56557 8.67779 3.5764 8.37445 3.58223 8.07943C3.58806 7.79193 3.8239 7.55859 4.1089 7.55859C4.3964 7.55859 4.63307 7.79276 4.63557 8.08193C4.6714 11.4503 4.7989 11.8645 4.84056 12.0011C5.05723 12.7053 5.3589 13.4295 6.07806 13.942C6.35973 14.1436 6.74973 14.077 6.94973 13.7961C7.15056 13.5153 7.08473 13.1245 6.8039 12.9245C6.4089 12.6428 6.2114 12.2045 6.0364 11.637C6.01556 11.5578 5.99223 11.347 5.9714 11.0111C6.37056 10.9845 6.7439 11.0703 7.08223 11.2795C7.7589 11.6995 8.1739 12.507 8.28556 13.122C8.41556 13.8236 8.45306 16.1378 8.44473 17.2195C8.44223 17.5645 8.71973 17.847 9.06473 17.8495H9.06973C9.41223 17.8495 9.69223 17.5728 9.69473 17.2295C9.70056 16.5486 9.68556 13.8161 9.51556 12.897C9.36556 12.0761 8.81223 10.8828 7.7414 10.2178Z" fill="#68717C"/>
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M13.5568 5.34833V5.34583C13.9343 4.17167 13.5118 2.69417 12.1534 2.255C11.8159 2.14583 11.4468 2.12 11.0976 2.18C10.8209 2.22 10.5759 2.355 10.3559 2.505C10.1476 2.365 9.90092 2.22917 9.62925 2.1825C9.26842 2.12 8.90009 2.145 8.56259 2.255C7.20175 2.69417 6.77842 4.17167 7.15425 5.34167C7.71342 7.1375 10.0801 8.2575 10.1809 8.30417C10.2368 8.33 10.2968 8.34333 10.3568 8.34333C10.4168 8.34333 10.4768 8.33 10.5326 8.30417C10.6309 8.25834 12.9634 7.15667 13.5568 5.34833Z" fill="#68717C"/>
                            </svg>
                        </span>
                     </div>
                      </div>
                      <span style="display:${d.data.isCustodianPresent};font-size:14px; font-weight:500;color:#2E4360;background-color:#EFF0F1; padding:8px">
                       c/o ${d.data.custodian != null ? d.data.custodian.custodianName : ""} 
                      </span>
                   </div>

                   <div style="display:${d.data.isSpousePresent};border-bottom:4px solid #E4E2E9;width:130px;margin-left:160px;margin-top:${d.data.spouseLinePosition};color:#cccccc;backgroud-color:#EAECEF"></div>
                   <div style="display:${d.data.isSpousePresent};border-right:4px solid #E4E2E9;width:130px;margin-left:129px;margin-top:0px;height:60px"></div>
                   <div class="card-spourse" style="display:${d.data.isSpousePresent};top:${outsideCircleDim / 2 - 10}px;position:absolute;margin-left:281px">
                  
                   <div style="text-align:center;font-size:16px; display: flex; align-items: center; justify-content: flex-start;gap: 9px;">
                   <div style="font-size:14px!important; font-weight:600 !important; line-height:28px !important">

                   <button type="button" class="h-8 justify-start items-center gap-2 inline-flex relative text-left">
                    <div class="w-8 h-8 p-2.5 rounded-[100px] border flex-col justify-center items-center gap-2.5 inline-flex" style="background-color: ${colorScheme.backgroundColor} !important; border: 1px solid ${colorScheme.borderColor} !important; color: ${colorScheme.textColor} !important;"   >
                        <div class="text-center text-xs font-medium capitalize leading-tight"   >
                                      ${d.data.spouseInitials}
                         </div>
                        </div>
                    </button>

                        
                      </div>
                       <div style="padding-top:10px">
                       <h2 style="font-size:14px!important; font-weight:600 !important; line-height:28px !important"> ${d.data.spouseDetail != null ? d.data.spouseDetail.spouseName : ""}   </h2>

                       <div style="font-size:12px; font-weight:400; color:#2E4360">
                           Spouse 
                       </div>

                       </div>
                     
                   </div>
                   </div>
               </div>
  `;
            })

            .compact(false)
            .expandAll().fit()
            .render();

    }

    updateChartSpouse() {

        if (this.data == undefined) {
            return;
        }
        if (!this.data) {
            return;
        }
        if (!this.chart) {
            return;
        }

        const self = this;
        this.chart = new OrgChart()
            .container('.chart-container')
            .data(this.dataArray)
            .nodeId((dataItem: any) => dataItem.id)
            .parentNodeId((dataItem: any) =>
                dataItem.parentId
            )
            .rootMargin(100)
            .nodeWidth((d) => 270)
            // .nodeHeight((d) => 140)
            .childrenMargin((d) => 130)
            .compactMarginBetween((d) => 75)
            .compactMarginPair((d) => 80)
            .nodeContent(function (d: any, i: any, arr: any, state: any) {
                const colors = [
                    '#6E6B6F',
                    '#18A8B6',
                    '#F45754',
                    '#96C62C',
                    '#BD7E16',
                    '#802F74',
                ];
                const color = colors[d.depth % colors.length];
                const outsideCircleDim = 70;

                const colorScheme = self.getColorScheme(i);
                return `

                <style>

                .chart-container{
                    background-color: #FBFBFB !important;
                    padding-top:20px;
                }
            
                .card{
                    width: 230px !important;
                    background-color: #FFF !important;
                    // border:2px solid #E1E3E5 !important;
                    border-radius:8px !important;
                    // padding:8px 12px 16px 12px !important;
                    box-shadow: rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px !important;

                  }
                  .card > div{
                     padding:8px 12px 16px 12px !important;
                  }

                  .card-spourse{
                    width: 230px !important;
                    background-color: #FFF !important;
                    // border:2px solid #E1E3E5 !important;
                    border-radius:8px !important;
                    padding:8px 12px 16px 12px !important;
                    box-shadow: rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px !important;
                  }
                </style>
               
                
                    
                <div class="main" style="position:absolute;width:${d.width * 2}px;">
                   <div class="card" style="top:${outsideCircleDim / 2 + 10}px;position:absolute;width:${d.width}px">
                      <div style="text-align:center;font-size:16px; display: flex; align-items: center; justify-content: flex-start;gap: 9px;">
                          
                          <button type="button" class="h-8 justify-start items-center gap-2 inline-flex relative text-left">
                                  <div class="w-8 h-8 p-2.5 rounded-[100px] border flex-col justify-center items-center gap-2.5 inline-flex" style="background-color: ${colorScheme.backgroundColor} !important; border: 1px solid ${colorScheme.borderColor} !important; color: ${colorScheme.textColor} !important;"   >
                                      <div class="text-center text-xs font-medium capitalize leading-tight"   >
                                      ${d.data.initials}
                                        
                                      </div>
                                      </div>
                                </button>
                        
                         <div style="text-align:left;padding-top:10px;font-size:16px">
                         <h2 style="font-size:14px!important; font-weight:600 !important; line-height:28px !important ">
                            ${d.data.name} 

                        </h2>
                        
                        <div style="display:${d.data.isChildMinor};align-items: center;justify-content: center;gap: 5px; font-size:12px; font-weight:400; color:#2E4360">
                            ${d.data.relationship}
                        </div> 
                        <span style="display:${d.data.isCustodianPresent}; position: absolute;right: 12px;top: 8px;">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M18.489 8.9511C18.479 8.6461 18.4698 8.3461 18.464 8.05443C18.4432 7.09193 17.6465 6.30859 16.6865 6.30859C15.7173 6.30859 14.9198 7.09776 14.9082 8.06943C14.9023 8.7161 14.8915 9.27777 14.8773 9.76444C14.2273 9.7261 13.6065 9.8736 13.0515 10.2186C11.9807 10.8828 11.4273 12.0769 11.279 12.8953C11.1073 13.8269 11.0948 16.5519 11.1007 17.2311C11.104 17.5744 11.3832 17.8503 11.7257 17.8503H11.7315C12.0765 17.8469 12.354 17.5644 12.3507 17.2194C12.339 15.9544 12.389 13.7678 12.5082 13.1203C12.6198 12.5078 13.0348 11.7003 13.7115 11.2811C14.0498 11.0703 14.4232 10.9828 14.824 11.0103C14.8032 11.3386 14.7807 11.5553 14.7598 11.6336C14.584 12.2044 14.3865 12.6428 13.9915 12.9253C13.7107 13.1253 13.6448 13.5161 13.8457 13.7961C14.0457 14.0769 14.4357 14.1436 14.7173 13.9419C15.4407 13.4261 15.749 12.6711 15.9548 12.0003C16.0982 11.5319 16.1448 9.61027 16.1582 8.08276C16.1615 7.79359 16.3982 7.55859 16.6865 7.55859C16.9715 7.55859 17.2082 7.79276 17.214 8.07943C17.2198 8.3761 17.229 8.6811 17.2398 8.99194C17.2907 10.5136 17.3423 12.0869 16.9123 13.3978C16.4698 14.7528 15.5823 15.8936 14.4132 16.6086C14.119 16.7886 14.0273 17.1736 14.2065 17.4686C14.3248 17.6611 14.5298 17.7669 14.7407 17.7669C14.8515 17.7669 14.9648 17.7378 15.0665 17.6753C16.4882 16.8044 17.5665 15.4236 18.1007 13.7861C18.599 12.2661 18.5407 10.5044 18.489 8.9511Z" fill="#68717C"/>
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M7.7414 10.2178C7.18556 9.87445 6.56556 9.72695 5.91806 9.76445C5.90473 9.28612 5.89306 8.72862 5.88556 8.06859C5.8764 7.09776 5.0789 6.30859 4.1089 6.30859C3.14723 6.30859 2.35057 7.09193 2.33223 8.05443C2.3264 8.34445 2.3164 8.64195 2.30723 8.94612C2.25473 10.5011 2.1964 12.2636 2.6939 13.7853C3.23057 15.4245 4.30806 16.8053 5.7289 17.6745C5.83056 17.737 5.9439 17.767 6.05473 17.767C6.26556 17.767 6.47056 17.6611 6.58806 17.4678C6.76806 17.1736 6.6764 16.7886 6.3814 16.6086C5.2139 15.8945 4.3264 14.7528 3.88223 13.3961C3.45307 12.0845 3.50473 10.5103 3.5564 8.98695C3.56557 8.67779 3.5764 8.37445 3.58223 8.07943C3.58806 7.79193 3.8239 7.55859 4.1089 7.55859C4.3964 7.55859 4.63307 7.79276 4.63557 8.08193C4.6714 11.4503 4.7989 11.8645 4.84056 12.0011C5.05723 12.7053 5.3589 13.4295 6.07806 13.942C6.35973 14.1436 6.74973 14.077 6.94973 13.7961C7.15056 13.5153 7.08473 13.1245 6.8039 12.9245C6.4089 12.6428 6.2114 12.2045 6.0364 11.637C6.01556 11.5578 5.99223 11.347 5.9714 11.0111C6.37056 10.9845 6.7439 11.0703 7.08223 11.2795C7.7589 11.6995 8.1739 12.507 8.28556 13.122C8.41556 13.8236 8.45306 16.1378 8.44473 17.2195C8.44223 17.5645 8.71973 17.847 9.06473 17.8495H9.06973C9.41223 17.8495 9.69223 17.5728 9.69473 17.2295C9.70056 16.5486 9.68556 13.8161 9.51556 12.897C9.36556 12.0761 8.81223 10.8828 7.7414 10.2178Z" fill="#68717C"/>
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M13.5568 5.34833V5.34583C13.9343 4.17167 13.5118 2.69417 12.1534 2.255C11.8159 2.14583 11.4468 2.12 11.0976 2.18C10.8209 2.22 10.5759 2.355 10.3559 2.505C10.1476 2.365 9.90092 2.22917 9.62925 2.1825C9.26842 2.12 8.90009 2.145 8.56259 2.255C7.20175 2.69417 6.77842 4.17167 7.15425 5.34167C7.71342 7.1375 10.0801 8.2575 10.1809 8.30417C10.2368 8.33 10.2968 8.34333 10.3568 8.34333C10.4168 8.34333 10.4768 8.33 10.5326 8.30417C10.6309 8.25834 12.9634 7.15667 13.5568 5.34833Z" fill="#68717C"/>
                            </svg>
                         
                        </span>
                     </div>
                    
                      </div>
                      <span style="display:${d.data.isCustodianPresent};align-items: center;gap: 2px;font-size:14px; font-weight:500;color:#2E4360;background-color:#EFF0F1; padding:8px">
                        ${d.data.custodian != null ? d.data.custodian.custodianName : ""} 
                      </span>
                     
                   </div>
  `;
            })

            .compact(false)
            .expandAll().fit()
            .render();

    }

    async exportImg() {
        this.chart.exportImg({ full: true });
        this.chart.zoomOut();
    }

    async downloadPdf() {
        this.chart.exportImg({
            save: false,
            full: true,
            onLoad: (base64: string) => {
                var pdf = new jspdf.jsPDF('p', 'pt', [48, 135]);
                var img = new Image();
                img.src = base64;
                img.onload = function () {
                    pdf.addImage(
                        img,
                        'JPEG',
                        5,
                        5,
                        595 / 3,
                        ((img.height / img.width) * 595) / 3
                    );
                    pdf.save('chart.pdf');
                };
            },
        });
    }


    async getLegalFormDataByFetch() {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: FAMILY_TREE_DATA_FETCH,
                variables: {
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })
        const responseBody = await response.json();
        if (responseBody.data != undefined && responseBody.data.familyTreeNode2 != undefined) {
            this.dataArray = responseBody.data.familyTreeNode2;
            if (this.dataArray.length > 0 && this.dataArray[0].spouseDetail != null) {
                this.isSpoursePresent = true;
            }
            else {
                this.isSpoursePresent = false;
            }
            if (this.isSpoursePresent)
                this.updateChart();
            else
                this.updateChartSpouse();
        }
        this._apiService.setLoading(true)
        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000)
        return responseBody.data;


    }


}
