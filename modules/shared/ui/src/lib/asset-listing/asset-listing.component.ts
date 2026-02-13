import { Component, EventEmitter, Input, Output, SimpleChanges, HostListener, ContentChild, AfterContentInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { PhoneNumberPipe } from '../pipes/phone-number.pipe';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
    selector: 'app-asset-listing',
    standalone: true,
    imports: [CommonModule, FormsModule, IconsComponent, PhoneNumberPipe],
    templateUrl: './asset-listing.component.html',
    styleUrls: ['./asset-listing.component.scss'],
})
export class AssetListingComponent implements AfterContentInit {
    @Input() data: any[] = [];  // Data passed from parent
    @Input() displayColumns: string[] = [];  // Columns to display
    @Input() headerColumns: string[] = [];  // Headers to display
    @Input() currencyColumns: string[] = [];  // Keys for columns to format as currency
    @Input() dateColumns: string[] = [];
    @Input() infoColumn?: string;  // Configuration for column with icon
    @Input() documentColumn!: string;  // Key for the column containing document attachments
    @Input() isSelectable = false;
    @Input() showActionsColumn: boolean = false;
    @Input() primaryButtonText!: string;
    @Input() secondaryButtonText!: string;
    @Input() ternaryButtonText!: string;
    @Input() badgeColumn!: string;  // Key for the column to display as a badge
    @Input() badgeRoundedColumn!: string;  // Key for the column to display as a badge
    @Input() encryptedColumn!: string;
    @Input() actionColumnText?: string;  // New input to determine action column text
    @Input() primaryButtonCondition?: { [key: string]: string | string[] };  // New input for conditional display of primary button
    @Input() secondaryButtonCondition?: { [key: string]: string | string[] };  // New input for conditional display of secondary button
    @Input() ternaryButtonCondition?: { [key: string]: string | string[] };  // New input for conditional display of ternary button
    @Input() isClickableColumn = false;
    @Input() toggleCol?: string;  // Column name that should be rendered as toggle or badge
    @Output() toggleChange = new EventEmitter<{item: any, column: string, value: boolean}>();  // Emit toggle changes
    @Input() isClickableColumnString!: string;;
    @Input() showIconsInActionColumn: boolean = false; // New input to display icons in Action column without dropdown
    @Output() selectionChange = new EventEmitter<any[]>();  // Emit selected items
    @Output() documentClick = new EventEmitter<any>();


    selectedItems: boolean[] = [];  // Tracks selected state for each row
    selectAll: boolean = false;  // Tracks "Select All" checkbox state
    showInfoDetail: boolean = false;  // Tracks visibility of info details
    infoDetails: any;
    @Output() legalForm = new EventEmitter<any>();
    @Output() primary = new EventEmitter<any>();
    @Output() secondary = new EventEmitter<any>();
    @Output() ternary = new EventEmitter<any>();

    dropdownIndex: number | null = null;

    @ContentChild('primary-icon') primaryIcon: any;
    @ContentChild('secondary-icon') secondaryIcon: any;
    @ContentChild('ternary-icon') ternaryIcon: any;
    hasPrimaryIcon: boolean = false;
    hasSecondaryIcon: boolean = false;
    hasTernaryIcon: boolean = false;

    constructor(private currentUserService: CurrentUserService) {}

    isReadOnlyMode(): boolean {
        return this.currentUserService.isReadOnlyMode();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['data'] && this.data != undefined) {
            this.selectAll = this.data.every(item => item.isSelected);
        }
    }

    ngAfterContentInit() {
        this.hasPrimaryIcon = !this.primaryIcon;
        this.hasSecondaryIcon = !this.secondaryIcon;
        this.hasTernaryIcon = !this.ternaryIcon;
    }

    // When the "Select All" checkbox is toggled
    toggleSelectAll(): void {
        this.selectAll = !this.selectAll;
        this.data.forEach(item => {
            item.isSelected = this.selectAll;
        });
        this.emitSelection();  // Emit the selected rows
    }

    // Check if a row is selected
    isSelected(index: number): boolean {
        return this.selectedItems[index];
    }

    // Emit the selected items to the parent component
    emitSelection() {
        const selectedData = this.data.filter(item => item.isSelected);
        this.selectionChange.emit(selectedData);
    }

    // Dynamically determine which columns to display based on the displayColumns input
    getDynamicColumns(): string[] {
        return this.displayColumns.length > 0 ? this.displayColumns : Object.keys(this.data[0] || {}).filter(key => key !== 'isSelected');
    }

    isArray(value: any): boolean {
        return Array.isArray(value);
    }

    // Format number as currency
    formatAsCurrency(value: any): string {
        // Remove any existing commas from the value
        const cleanedValue = typeof value === 'string' ? value.replace(/,/g, '') : value;
        const numValue = typeof cleanedValue === 'string' ? parseFloat(cleanedValue) : cleanedValue;

        if (!isNaN(numValue)) {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,  // Set minimum fraction digits to 2
                maximumFractionDigits: 2   // Set maximum fraction digits to 2
            }).format(numValue);
        }
        return value;  // Return the original value if it's not a valid number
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

    // Method to handle individual row selection toggle
    toggleRowSelection(index: number) {
        // Toggle the isSelected key of the specific item
        this.data[index].isSelected = !this.data[index].isSelected;

        this.updateSelectAllState(); // Check if all rows are selected, and update selectAll accordingly
        this.emitSelection(); // Emit the selected rows
    }

    // Update the state of the "Select All" checkbox based on the individual selections
    updateSelectAllState() {
        this.selectAll = this.data.every(item => item.isSelected);  // Check if all items are selected
    }

    // Method to check if the column is a "Documents" column
    isDocumentColumn(column: string, item: any): boolean {
        return this.documentColumn && item[this.documentColumn] && Array.isArray(item[this.documentColumn]);
    }

    isImage(fileUrl: string): boolean {
        return fileUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null;
    }

    // Determine if the file is a PDF
    isPdf(fileUrl: string): boolean {
        return fileUrl.match(/\.(pdf)$/i) != null;
    }

    isExcel(docUrl: any): boolean {
        const extension = docUrl.split('.').pop().toLowerCase();
        return ['xls', 'xlsx', 'xlsm', 'xlsb', 'xlt', 'xltx', 'xltm'].includes(extension);
    }

    isWord(docUrl: any): boolean {
        const extension = docUrl.split('.').pop().toLowerCase();
        return ['doc', 'docx', 'dot', 'dotx', 'docm', 'dotm'].includes(extension);
    }

    handleDocumentClick(documents: any[]) {
        this.documentClick.emit(documents);
    }

    formatAsDate(value: any): string {
        const dateValue = new Date(value); // Convert to a Date object
        if (!isNaN(dateValue.getTime())) { // Check if it's a valid date
            return new Intl.DateTimeFormat('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            }).format(dateValue); // Format as "Month Day, Year"
        }
        return value; // Return the original value if it's not a valid date
    }

    // Check if a column is a date column
    isDateColumn(column: string): boolean {
        return this.dateColumns.includes(column);
    }

    toggleDropdown(index: number): void {
        this.dropdownIndex = this.dropdownIndex === index ? null : index;
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        // Close dropdown menu if clicking outside
        if (!target.closest('.actions-container')) {
            this.dropdownIndex = null;
        }
        // Close info popup if clicking outside
        if (this.showInfoDetail && !target.closest('.info-icon-container')) {
            this.closeInfoPopup(event);
        }
    }

    onEdit(item: any, index: number): void {
        this.primary.emit({ item, index });
        this.dropdownIndex = null; // Close dropdown
    }

    onLegalFormClick(item: any) {
        this.legalForm.emit({ item });

    }

    onRemove(item: any, index: number): void {
        this.secondary.emit({ item, index });
        this.dropdownIndex = null; // Close dropdown
    }

    onTernary(item: any, index: number) {
        this.ternary.emit({ item, index });
    }

    onActionTextClick(item: any, index: number): void {
        this.primary.emit({ item, index });
    }

    clearSelection(): void {
        this.data.forEach(item => item.isSelected = false);
        this.selectAll = false;
        this.emitSelection();
    }

    // Method to format the serialNo to show only the last 5 digits
    formatSerialNo(serialNo: string): string {
        return serialNo.slice(-5);
    }

    // Method to format the encrypted value
    formatEncryptedValue(value: string): string {
        return value.slice(0, -4).replace(/./g, '*') + value.slice(-4);
    }

    // Method to check if the primary button should be displayed based on the condition key
    shouldDisplayPrimaryButton(item: any): boolean {
        if (this.primaryButtonCondition) {
            const [key, value] = Object.entries(this.primaryButtonCondition)[0];

            // Handle multiple values (array case)
            if (Array.isArray(value)) {
                return value.some(val => {
                    const itemValue = item[key];
                    const valStr = typeof val === 'string' ? val : String(val);
                    const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
                    
                    return itemValue === val || 
                           itemValueStr.toLowerCase() === valStr.toLowerCase();
                });
            }
            
            // Handle single value
            const itemValue = item[key];
            const valueStr = typeof value === 'string' ? value : String(value);
            const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
            
            return itemValue === value || itemValueStr.toLowerCase() === valueStr.toLowerCase();
        }
        return true;
    }

    // Method to check if the secondary button should be displayed based on the condition key
    shouldDisplaySecondaryButton(item: any): boolean {
        if (this.secondaryButtonCondition) {
            const [key, value] = Object.entries(this.secondaryButtonCondition)[0];
            
            // Handle multiple values (array case)
            if (Array.isArray(value)) {
                return value.some(val => {
                    const itemValue = item[key];
                    const valStr = typeof val === 'string' ? val : String(val);
                    const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
                    
                    return itemValue === val || 
                           itemValueStr.toLowerCase() === valStr.toLowerCase();
                });
            }
            
            // Handle single value
            const itemValue = item[key];
            const valueStr = typeof value === 'string' ? value : String(value);
            const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
            
            return itemValue === value || itemValueStr.toLowerCase() === valueStr.toLowerCase();
        }
        return true;
    }

    // Method to check if the ternary button should be displayed based on the condition key
    shouldDisplayTernaryButton(item: any): boolean {
        if (this.ternaryButtonCondition) {
            const [key, value] = Object.entries(this.ternaryButtonCondition)[0];
            
            // Handle multiple values (array case)
            if (Array.isArray(value)) {
                return value.some(val => {
                    const itemValue = item[key];
                    const valStr = typeof val === 'string' ? val : String(val);
                    const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
                    
                    return itemValue === val || 
                           itemValueStr.toLowerCase() === valStr.toLowerCase();
                });
            }
            
            // Handle single value
            const itemValue = item[key];
            const valueStr = typeof value === 'string' ? value : String(value);
            const itemValueStr = typeof itemValue === 'string' ? itemValue : String(itemValue);
            
            return itemValue === value || itemValueStr.toLowerCase() === valueStr.toLowerCase();
        }
        return true;
    }

    isFromLegalForm(): boolean {
        return this.headerColumns.indexOf('Form No.') > -1;
    }

    onInfoClick(event: MouseEvent, item: any, index: number): void {
        event.stopPropagation(); // Prevent event bubbling
        if (this.showInfoDetail && this.infoDetails === item) {
            this.closeInfoPopup(event);
        } else {
            this.showInfoDetail = true;
            this.infoDetails = item;
        }
    }

    closeInfoPopup(event: MouseEvent): void {
        event.stopPropagation(); // Prevent event bubbling
        this.showInfoDetail = false;
        this.infoDetails = null;
    }

    isBoolean(value: any): boolean {
        return typeof value === 'boolean';
    }

    onToggleChange(item: any, column: string, event: Event): void {
        const value = (event.target as HTMLInputElement).checked;
        item[column] = value;
        this.toggleChange.emit({ item, column, value });
    }

    updatePrimaryButtonText(item: any) {
        if (item.status === 'Approval Pending') {
            return 'Approve';
        } else if (item.status || item.status === false) {
            return 'Edit';
        }
        return this.primaryButtonText;
    }

    updateSecondaryButtonText(item: any) {
        if (item.status === 'Approval Pending') {
            return 'Reject';
        }
        return this.secondaryButtonText;
    }

}