import { Component, ElementRef, EventEmitter, HostListener, OnInit, Output, Renderer2 } from '@angular/core';
import { MatterService } from '../services/matter.service';
import { NavigationEnd, Router } from '@angular/router';

@Component({
    selector: 'app-matter-filter',
    templateUrl: './matter-filter.component.html',
    styleUrls: ['./matter-filter.component.scss'],
})
export class MatterFilterComponent implements OnInit {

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
        Attorney: new Array(),
        name: '',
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
        this.filterModel.Attorney = [];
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
        this._matterService.setMatterFilter(this.filterModel);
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

    checkedAttorneyFilter(item: any) {
        let isPresent = this.filterModel.Attorney.includes(item);
        if (item == 'Unassigned') {
            if (!isPresent) {
                this.isUnassignedChecked = false;
            }
            else {
                this.isUnassignedChecked = true;
            }
        }
        else {
            if (!isPresent) {
                this.isAssignedChecked = false;
            }
            else {
                this.isAssignedChecked = true;

            }
        }
        return this.filterModel.Attorney.includes(item);
    }

    onChangeAttorneyFilter(item: string): void {

        if (this.filterModel.Attorney.length > 0) {
            this.filterModel.Attorney = [];
        }
        const findIndex = this.filterModel.Attorney.findIndex(x => x === item);
        if (findIndex > -1) {
            this.filterModel.Attorney.splice(findIndex, 1);
            this.attorneyFilterCount = this.filterModel.Attorney.length;
        } else {
            if (this.isAssignedChecked) {
                this.isUnassignedChecked = false;
            }
            else {
                this.isAssignedChecked = false;
            }
            if (this.isAssignedChecked || this.isUnassignedChecked) {
                this.filterModel.Attorney.push(item);
                this.attorneyFilterCount = this.filterModel.Attorney.length;
            }
        }
        if (!this.isAssignedChecked && !this.isUnassignedChecked) {
            this.attorneyFilterCount = 0;
            this.filterModel.Attorney = [];
        }
    }

    resetFilters(): void {
        this.stageFilterCount = 0;
        this.attorneyFilterCount = 0;
        this.filterModel.stage = [];
        this.filterModel.Attorney = [];
        this._matterService.setMatterFilter(this.filterModel);
        this.filterDropdownVisible = false;
        this.emitFilterModel.emit(this.filterModel);
    }
}
