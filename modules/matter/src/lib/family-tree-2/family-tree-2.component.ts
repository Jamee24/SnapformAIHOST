import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OrgChartModule } from 'angular13-organization-chart';
import { CommonModule } from '@angular/common';
import { OtganizationTreeComponent } from '../organization-tree/organization-tree.component';
import * as d3 from "d3";
import { D3OrgChartComponent } from './d3-org-chart/d3-org-chart.component';
@Component({
    selector: 'app-family-tree-2',
    standalone: true,
    templateUrl: './family-tree-2.component.html',
    styleUrls: ['./family-tree-2.component.scss'],
    imports: [OrgChartModule, CommonModule, OtganizationTreeComponent, D3OrgChartComponent]
})

export class FamilyTree2Component implements OnInit {
    data!: any;
    constructor(
        public dialog: MatDialog,
    ) {

    }

    ngOnInit(): void {

        d3.csv(
            "https://raw.githubusercontent.com/bumbeishvili/sample-data/main/data-oracle.csv"
        ).then(data1 => {
            if (data1 != null)
                this.data = data1;
        });
    }

}
