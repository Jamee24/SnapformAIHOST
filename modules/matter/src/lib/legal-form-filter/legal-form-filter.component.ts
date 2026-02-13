import { Component, ElementRef, EventEmitter, HostListener, OnInit, Output, Renderer2 } from '@angular/core';
import { MatterService } from '../services/matter.service';
import { NavigationEnd, Router } from '@angular/router';

@Component({
    selector: 'app-legal-form-filter',
    templateUrl: './legal-form-filter.component.html',
    styleUrls: ['./legal-form-filter.component.scss'],
})
export class LegalFormFilterComponent implements OnInit {

    // eslint-disable-next-line @typescript-eslint/no-inferrable-types
    attorneyFilterCount: number = 0;
    // eslint-disable-next-line @typescript-eslint/no-inferrable-types
    stageFilterCount: number = 0;
    @Output() emitFilterModel = new EventEmitter();
    public filterDropdownVisible = false;
    public filterModel = {
        // eslint-disable-next-line @typescript-eslint/no-array-constructor
        stage: new Array(),
        // eslint-disable-next-line @typescript-eslint/no-array-constructor
    };
    public isAssignedChecked: boolean;
    public isUnassignedChecked: boolean;
    constructor(
        private _matterService: MatterService,
        private router: Router,
        private el: ElementRef
    ) {
        this.isAssignedChecked = false;
        this.isUnassignedChecked = false;
        this.filterModel.stage = [];
    }


    @HostListener('document:click', ['$event'])
    onDocumentClick(event: Event): void {
        if (!this.el.nativeElement.contains(event.target)) {
            this.filterDropdownVisible = false;
        }
    }

    ngOnInit(): void {
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                
                this.resetFilters();
            }
        });
    }

    closeDropdown(): void {
        this.filterDropdownVisible = false;
    }
    toggleFilter(): void {
        this.filterDropdownVisible = !this.filterDropdownVisible;
    }

    applyFilters(): void {
        this._matterService.setLegalFormFilter(this.filterModel);
        this.emitFilterModel.emit(this.filterModel);
        this.toggleFilter();
    }


    onChangeStatusFilter(type: string): void {
        const findIndex = this.filterModel.stage.findIndex(x => x === type);
        if (findIndex > -1) {
            this.filterModel.stage.splice(findIndex, 1);
        } else {
            this.filterModel.stage.push(type);
        }

        this.stageFilterCount = this.filterModel.stage.length;
    }

    checkedStageFilter(item: any) {
        return this.filterModel.stage.includes(item);
    }



    resetFilters(): void {
        this.stageFilterCount = 0;
        this.attorneyFilterCount = 0;
        this.filterModel.stage = [];
        this._matterService.setLegalFormFilter(this.filterModel);
        this.filterDropdownVisible = false;
        this.emitFilterModel.emit(this.filterModel);
    }
}
