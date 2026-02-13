import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OrgChartModule } from 'angular13-organization-chart';
import { MyTreeNode, MyTreeNode2 } from '../interfaces/treeNode';
import { CommonModule } from '@angular/common';
import { OtganizationTreeComponent } from '../organization-tree/organization-tree.component';
import { ApiService } from '../../../../../src/services/apiService.service';
import { SidebarService } from '../services/sidebar.service';
import { FAMILY_TREE_DATA_FETCH } from '../GraphQL/queries';
import { FamilyTreeNode } from '../interfaces/matter';
@Component({
    selector: 'app-family-tree',
    standalone: true,
    templateUrl: './family-tree.component.html',
    styleUrls: ['./family-tree.component.scss'],
    imports: [OrgChartModule, CommonModule, OtganizationTreeComponent]
})

export class FamilyTreeComponent implements OnInit {
    tree!: MyTreeNode;
    tree2!: MyTreeNode2;
    data: FamilyTreeNode;
    constructor(
        public dialog: MatDialog,
        private _apiService: ApiService,
        private _sideBaseService: SidebarService,
    ) {
        this.data = new FamilyTreeNode();
    }

    ngOnInit(): void {

        this.tree2 = {
            descendent: {
                name: 'Markus Walker',
                age: 66,
                css: 'background-color:#e5e7eb !important',
                relationship: "Descendent",
                gender: "male"
            },
            spouse: {
                name: 'Martha Reagan',
                age: 66,
                css: 'background-color:#e5e7eb !important',
                relationship: "Spouse",
                gender: "female"
            },
            isChildrenVisible: true,
            children: [
                {
                    age: '30',
                    name: 'Pepper Potts',
                    image: 'assets/chart-images/3.jpg',
                    css: 'background-color: #e5e7eb !important',
                    isChildrenVisile: true,
                    children: [],
                    relationship: "Son",
                    gender: "male",
                    custodian: {
                        age: "40",
                        name: "Custodian-1",
                        relationship: "Custodian",
                        phoneNumber: "888-88-888"
                    }
                },
                {
                    age: '34',
                    name: 'David Goodman',
                    image: 'assets/chart-images/9.png',
                    css: 'background-color: #e5e7eb !important',
                    isChildrenVisile: true,
                    children: [],
                    relationship: "Grand-son",
                    gender: "male",
                    custodian: {
                        age: "10",
                        name: "Custodian-2",
                        relationship: "Custodian",
                        phoneNumber: "888-88-888"
                    }
                },
                {
                    name: 'Brian Bargeman',
                    image: 'assets/chart-images/5.png',
                    css: 'background-color: #e5e7eb !important',
                    gender: "female",
                    relationship: "Daughter",
                    age: '40',
                    isChildrenVisile: true,
                    children: [
                        {
                            name: 'Virginia Carroll',
                            image: 'assets/chart-images/6.png',
                            css: 'background-color:#e5e7eb !important',
                            isChildrenVisile: true,
                            children: [],
                            gender: "male",
                            relationship: "Great Grand-son",
                            age: '17',
                            custodian: {
                                age: "90",
                                name: "Custodian-3",
                                relationship: "Custodian",
                                phoneNumber: "888-88-888"
                            }
                        },
                        {
                            name: 'Brendan Carroll',
                            image: 'assets/chart-images/6.png',
                            css: 'background-color:#e5e7eb !important',
                            gender: "female",
                            relationship: "Great Grand-daughter",
                            age: '22',
                            isChildrenVisile: true,
                            children: [
                                {
                                    name: 'Cara Sosa',
                                    image: 'assets/chart-images/6.png',
                                    css: 'background-color:#e5e7eb !important',
                                    isChildrenVisile: true,
                                    children: [],
                                    gender: "male",
                                    relationship: "Great Greeat Grand-daughter",
                                    age: '2',
                                },
                                {
                                    name: 'Victoria Foster',
                                    image: 'assets/chart-images/6.png',
                                    css: 'background-color:#e5e7eb !important',
                                    children: [],
                                    isChildrenVisile: true,
                                    gender: "male",
                                    relationship: "Great Greeat Grand-son",
                                    age: '7',
                                },
                            ]
                        },
                        {
                            name: 'Samuel Moore',
                            image: 'assets/chart-images/6.png',
                            css: 'background-color:#e5e7eb !important',
                            isChildrenVisile: true,
                            children: [],
                            relationship: "",
                            gender: "male",
                            age:"21"
                        }
                    ],
                }
            ]
        };

        this.tree = {
            name: 'Markus Walker',
            description: 'Descendent',
            image: 'assets/chart-images/1.png',
            css: 'background-color:#e5e7eb !important',

            //onClick: () => alert('Death to dogs'),
            children: [
                {
                    name: 'Pepper Potts',
                    image: 'assets/chart-images/3.jpg',
                    css: 'background-color: #e5e7eb !important',
                    children: []
                },
                {
                    name: 'David Goodman',
                    description: '38y Son',
                    image: 'assets/chart-images/9.png',
                    css: 'background-color: #e5e7eb !important',
                    children: []
                },
                {
                    name: 'Brian Bargeman',
                    image: 'assets/chart-images/5.png',
                    css: 'background-color: #e5e7eb !important',
                    children: [
                        {
                            name: 'Virginia Carroll',
                            image: 'assets/chart-images/6.png',
                            description: "22y Grand-Daughter",
                            css: 'background-color:#e5e7eb !important',
                            children: []
                        },
                        {
                            name: 'Brendan Carroll',
                            image: 'assets/chart-images/6.png',
                            description: "22y Grand-Daughter",
                            css: 'background-color:#e5e7eb !important',
                            children: [
                                {
                                    name: 'Cara Sosa',
                                    image: 'assets/chart-images/6.png',
                                    description: "3y Great Grand-Daughter",
                                    css: 'background-color:#e5e7eb !important',
                                    children: []
                                },
                                {
                                    name: 'Victoria Foster',
                                    image: 'assets/chart-images/6.png',
                                    description: "3m Great Grand-Daughter",
                                    css: 'background-color:#e5e7eb !important',
                                    children: []
                                },
                            ]
                        },
                        {
                            name: 'Samuel Moore',
                            image: 'assets/chart-images/6.png',
                            description: "22y Grand-Daughter",
                            css: 'background-color:#e5e7eb !important',
                            children: [
                            ]
                        }
                    ],
                }
            ]
        };
        this.createElement();
    }

    createElement() {

        const div2 = document.querySelectorAll('.ng13-org-chart-entity')[0];
        const div = document.querySelectorAll('.ng13-org-chart-entity .ng13-org-chart-entity-box')[0];


        if (div2) {
            const definitelyAnElement = div2;
            //div2.className = "dynamic"
            div2.append(div.innerHTML)
        }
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
        if (responseBody.data != undefined && responseBody.data.legalFormByName != undefined) {
            this.data = responseBody.data;
        }
        this._apiService.setLoading(true)
        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000)
        return responseBody.data;


    }
}
