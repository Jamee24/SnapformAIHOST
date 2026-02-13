/* eslint-disable @typescript-eslint/no-inferrable-types */
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, HostListener, ElementRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface FilterOption {
    label: string;
    value: string;
    checked: boolean;
}

interface Filter {
    label: string;
    options: FilterOption[];
}

@Component({
    selector: 'app-filter-dropdown',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './filter-dropdown.component.html',
    styleUrls: ['./filter-dropdown.component.scss']
})
export class FilterDropdownComponent implements OnInit {
    @Input() filters: Filter[] = [];
    @Input() isDisabled: boolean = false;
    @Output() filtersChanged = new EventEmitter<Filter[]>();
    @Input() isSingleSelection: boolean = false;
    overallCount: number = 0;
    dropdownOpen: boolean = false;
    openFilterIndex: number | null = null;

    tempFilters: Filter[] = []; // Temporary filters for UI

    constructor(private readonly elementRef: ElementRef) {}

    ngOnInit() {
        this.updateCount();
        this.initializeTempFilters();
    }

    initializeTempFilters() {
        this.tempFilters = JSON.parse(JSON.stringify(this.filters)); // Deep copy
    }

    updateCount() {
        this.overallCount = this.filters.reduce((count, filter) => {
            const hasCheckedOption = filter.options.some(option => option.checked);
            return count + (hasCheckedOption ? 1 : 0);
        }, 0);
    }

    getCheckedCount(options: FilterOption[]): number {
        return options.filter(option => option.checked).length;
    }

    clearAll() {
        this.tempFilters.forEach((filter, filterIndex) => {
            filter.options.forEach((option) => {
                option.checked = false; // Clear the temporary checkbox state
            });
            // Update the original filters as well
            this.filters[filterIndex].options.forEach((option) => {
                option.checked = false; // Ensure original state is cleared
            });
        });
        this.updateCount();
        this.filtersChanged.emit(this.filters); // Emit the cleared state
        this.close(); // Close dropdown after clearing
    }

    toggleDropdown() {
        this.dropdownOpen = !this.dropdownOpen;
        if (this.dropdownOpen) {
            this.initializeTempFilters(); // Load current filter state into temporary state
            this.openFilterIndex = null; // Close any previously opened sub-filters
        }
    }

    toggleFilterOptions(index: number) {
        this.openFilterIndex = this.openFilterIndex === index ? null : index; // Toggle the currently opened filter
    }

    applyFilters() {
        this.filters.forEach((filter, index) => {
            filter.options.forEach((option, i) => {
                option.checked = this.tempFilters[index].options[i].checked;
            });
        });
        this.updateCount(); // Update overall count before applying
        this.filtersChanged.emit(this.filters);
        this.close(); // Close dropdown after applying filters
    }

    // Handle checkbox change
    onCheckboxChange(option: FilterOption) {
        if (!this.isSingleSelection) {
            option.checked = !option.checked; // Toggle checked state
        }
        else {
            if (this.tempFilters.length > 0) {
                console.log(this.tempFilters[0].options);
                this.tempFilters[0].options.forEach((x: any) => {
                    if (x == option) {
                        x.checked = true;
                    }
                    else {
                        x.checked = false;
                    }
                })
            }
        }
    }

    close() {
        this.dropdownOpen = false;
        this.openFilterIndex = null
    }

    @HostListener('document:click', ['$event'])
    onClickOutside(event: Event) {
        if (this.dropdownOpen && !this.elementRef.nativeElement.contains(event.target)) {
            this.close();
        }
    }

}