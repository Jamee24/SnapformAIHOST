import { Component, Input, OnInit } from '@angular/core';
import { MyTreeNode2 } from '../interfaces/treeNode';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-organization-tree',
    standalone: true,
    templateUrl: './organization-tree.component.html',
    styleUrls: ['./organization-tree.component.scss'],
    imports: [CommonModule]
})
export class OtganizationTreeComponent implements OnInit {
    @Input() decendentdata = {} as MyTreeNode2;
    constructor() {

    }

    ngOnInit(): void {

    }

}
