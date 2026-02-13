import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HighlightPipe } from '@kingprobate/modules/shared/ui';
import { IconsComponent } from '@kingprobate/modules/icons';

/**
 * TableViewComponent
 * A reusable table component that renders dynamic data based on configuration
 * 
 * @example
 * <app-table-view 
 *   [config]="tableConfig"
 *   (rowClick)="handleRowClick($event)">
 * </app-table-view>
 */
@Component({
  selector: 'app-table-view',
  standalone: true,
  imports: [CommonModule, HighlightPipe, IconsComponent],
  templateUrl: './table-view.component.html',
  styleUrls: ['./table-view.component.scss']
})
export class TableViewComponent implements OnChanges {
  /** Table configuration object */
  @Input() config!: any;
  
  /** Loading state */
  @Input() isLoading: boolean = false;
  
  /** Emits when a clickable cell is clicked */
  @Output() rowClick = new EventEmitter<any>();

  /** Filtered and sorted data to display */
  displayData: any[] = [];
  
  /** Current sort column */
  sortColumn: string | null = null;
  
  /** Current sort direction */
  sortDirection: any = 'none';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      this.processData();
    }
  }

  /**
   * Get nested property value using dot notation
   * e.g., getNestedValue(obj, 'client.firstName') returns obj.client.firstName
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => {
      return current?.[prop];
    }, obj);
  }

  /**
   * Process data: filter and sort
   */
  private processData(): void {
    if (!this.config || !this.config.data) {
      this.displayData = [];
      return;
    }

    // Filter data based on search
    let filtered = this.filterData(this.config.data);
    
    // Sort data if sort is active
    if (this.sortColumn && this.sortDirection !== 'none') {
      filtered = this.sortData(filtered);
    }
    
    this.displayData = filtered;
  }

  /**
   * Filter data based on search query
   * Supports both direct properties and nested properties using dot notation
   * e.g., 'matterId' or 'client.firstName'
   * Also supports combined search for name fields (firstName + middleName + lastName)
   */
  private filterData(data: any[]): any[] {
    const query = this.config.searchQuery?.trim().toLowerCase();
    const searchItems = this.config.searchedItems;
    
    if (!query || !searchItems || searchItems.length === 0) {
      return data;
    }

    return data.filter(row => {
      // Check if we have client name fields in searchItems
      const hasClientNameFields = searchItems.some((key: string) => 
        key.includes('client.firstName') || key.includes('client.lastName') || key.includes('client.middleName')
      );

      // If we have client name fields and query has spaces, create combined name search
      if (hasClientNameFields) {
        const clientObj = this.getNestedValue(row, 'client');
        if (clientObj) {
          const firstName = clientObj.firstName || '';
          const middleName = clientObj.middleName || '';
          const lastName = clientObj.lastName || '';
          
          // Create combined name string
          const fullName = [firstName, middleName, lastName]
            .filter(name => name.trim() !== '')
            .join(' ')
            .toLowerCase();
          
          // Check if query matches the combined name
          if (fullName.includes(query)) {
            return true;
          }
        }
      }

      // Also check individual fields
      return searchItems.some((key: any) => {
        // Support nested properties using dot notation
        const value = key.includes('.') 
          ? this.getNestedValue(row, key)
          : row[key];
        
        if (value === null || value === undefined) {
          return false;
        }
        return String(value).toLowerCase().includes(query);
      });
    });
  }

  /**
   * Sort data based on current sort column and direction
   */
  private sortData(data: any[]): any[] {
    if (!this.sortColumn) {
      return data;
    }

    const columnIndex = this.config.headers.indexOf(this.sortColumn);
    const dataKey = this.config.columns[columnIndex];

    return [...data].sort((a, b) => {
      let aVal: any;
      let bVal: any;

      // Check if this is an object column
      if (this.isObjectColumn(dataKey)) {
        const objectConfig = this.config.objectColumns[dataKey];
        const objectKey = objectConfig.objectKey;
        const firstKey = objectConfig.keys[0]; // Sort by first key (e.g., firstName)
        
        aVal = a[objectKey]?.[firstKey];
        bVal = b[objectKey]?.[firstKey];
      } else {
        aVal = a[dataKey];
        bVal = b[dataKey];
      }

      // Handle null/undefined
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      let comparison = 0;

      // Check if values are dates (ISO string format)
      if (this.isISODateString(aVal) && this.isISODateString(bVal)) {
        const aDate = new Date(aVal).getTime();
        const bDate = new Date(bVal).getTime();
        comparison = aDate - bDate;
      }
      // Check if values are numbers
      else if (!isNaN(Number(aVal)) && !isNaN(Number(bVal))) {
        comparison = Number(aVal) - Number(bVal);
      }
      // Default to string comparison
      else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Check if string is ISO date format
   */
  private isISODateString(value: any): boolean {
    if (typeof value !== 'string') return false;
    const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
    return isoDateRegex.test(value);
  }

  /**
   * Toggle sort on column header click
   */
  onHeaderClick(header: string): void {
    if (!this.config.sortingItems?.includes(header)) {
      return; // Not a sortable column
    }

    // If clicking a different column, reset to ascending
    if (this.sortColumn !== header) {
      this.sortColumn = header;
      this.sortDirection = 'asc';
    } else {
      // Toggle through: ASC → DESC → ASC
      this.sortDirection = this.sortDirection === 'asc' 
        ? 'desc' 
        : 'asc';
    }

    this.processData();
  }

  /**
   * Check if column is sortable
   */
  isSortable(header: string): boolean {
    return this.config.sortingItems?.includes(header) || false;
  }

  /**
   * Get sort icon class for header
   */
  getSortIcon(header: string): string {
    if (this.sortColumn !== header) {
      return 'sort-icon-default';
    }
    return this.sortDirection === 'asc' 
      ? 'sort-icon-asc' 
      : 'sort-icon-desc';
  }

  /**
   * Check if cell is clickable
   */
  isClickable(column: string): boolean {
    return this.config.clickableItems?.includes(column) || false;
  }

  /**
   * Handle cell click
   */
  onCellClick(row: any, column: string): void {
    if (this.isClickable(column)) {
      this.rowClick.emit(row);
    }
  }

  /**
   * Check if column should render as badge
   */
  isBadgeColumn(column: string): boolean {
    return this.config.badgeColumn?.columnName === column;
  }

  /**
   * Badge variant style mapping
   * Maps variant names to their CSS classes
   */
  private readonly badgeVariantMap: { [key: string]: string } = {
    'primary': 'bg-sky-50 text-sky-600 border-sky-100',
    'success': 'bg-[#E6F7EE] border-[#D9F3E6] text-[#008B47]',
    'danger': 'bg-[#FEECEC] border-[#FDD8D8] text-[#C30C09]',
    'warning': 'bg-orange-50 text-amber-600 border-orange-100',
    'orange': 'bg-orange-50 text-amber-600 border-orange-100',
    'yellow': 'bg-yellow-50 border-orange-100 text-yellow-600',
    'pink': 'bg-[#FCEEF7] border-[#F8DDF0] text-[#AA227F]'
  };

  /**
   * Get badge CSS class for value
   * Supports both variant names and direct class strings
   */
  getBadgeClass(value: any): string {
    if (!this.config.badgeColumn) {
      return '';
    }

    const styleConfig = this.config.badgeColumn.styleConfig;
    const styleValue = styleConfig[value];

    if (!styleValue) {
      return '';
    }

    // Check if the value is a variant name (maps to badgeVariantMap)
    // or a full class string (legacy support)
    const lowerValue = styleValue.toLowerCase();
    if (this.badgeVariantMap[lowerValue]) {
      return this.badgeVariantMap[lowerValue];
    }

    // Return the original value if it's already a class string (backward compatibility)
    return styleValue;
  }

  /**
   * Get badge variant class by variant name
   * Use this method to get classes for a specific badge variant
   */
  getBadgeVariantClass(variantName: string): string {
    const lowerVariant = variantName.toLowerCase();
    return this.badgeVariantMap[lowerVariant] || '';
  }

  /**
   * Format date for display
   */
  formatDate(value: any, formatType: string = 'date-only'): string {
    if (!value || !this.isISODateString(value)) {
      return value;
    }

    const date = new Date(value);

    // Use provided format type or default to date-only
    switch (formatType) {
      case 'relative-format':
        return this.getRelativeDate(date);
      case 'date-only':
      default:
        return date.toISOString().split('T')[0];
    }
  }

  /**
   * Get date format type for a column
   */
  private getDateFormatType(column: string): string {
    if (!this.config.dateFormatConfig) {
      return 'date-only';
    }
    return this.config.dateFormatConfig[column] || 'date-only';
  }

  /**
   * Check if column is a complex object column
   */
  isObjectColumn(column: string): boolean {
    return this.config.objectColumns && this.config.objectColumns[column] !== undefined;
  }

  /**
   * Format object column by combining multiple keys
   */
  formatObjectColumn(row: any, column: string): string {
    const objectConfig = this.config.objectColumns[column];
    if (!objectConfig) {
      return '';
    }

    const sourceObject = row[objectConfig.objectKey];
    if (!sourceObject) {
      return '';
    }

    const keys = objectConfig.keys || [];
    const separator = objectConfig.separator || ' ';

    return keys
      .map((key: string) => sourceObject[key])
      .filter((value: any) => value !== null && value !== undefined && value !== '')
      .join(separator);
  }

  /**
   * Get relative date string (Today, Yesterday, n days ago)
   */
  private getRelativeDate(date: Date): string {
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else {
      return `${diffDays} days ago`;
    }
  }

  /**
   * Check if value should be formatted as date
   */
  shouldFormatAsDate(value: any): boolean {
    return this.isISODateString(value);
  }

  /**
   * Get cell value for display
   */
  getCellValue(row: any, column: string, header: string): any {
    // Check if this is an object column
    if (this.isObjectColumn(column)) {
      const value = this.formatObjectColumn(row, column);
      return value || 'N/A';
    }

    const value = row[column];
    
    // Return N/A if value is null, undefined, or empty string
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }
    
    // Check if this column should be formatted as a date
    if (this.shouldFormatAsDate(value)) {
      const formatType = this.getDateFormatType(column);
      return this.formatDate(value, formatType);
    }
    
    return value;
  }

  /**
   * Get array for skeleton rows
   */
  getSkeletonRows(): number[] {
    return Array(10).fill(0).map((_, i) => i);
  }

  /**
   * Get width class for column at index
   */
  getColumnWidth(index: number): string {
    if (!this.config.columnWidths || !this.config.columnWidths[index]) {
      return '';
    }
    return this.config.columnWidths[index];
  }

  /**
   * Check if a column should be highlighted based on searchedItems
   */
  shouldHighlightColumn(column: string): boolean {
    if (!this.config.searchedItems || this.config.searchedItems.length === 0) {
      return false;
    }

    // Check if column is directly in searchedItems
    if (this.config.searchedItems.includes(column)) {
      return true;
    }

    // Check if this is an object column with nested properties in searchedItems
    if (this.isObjectColumn(column)) {
      const objectConfig = this.config.objectColumns[column];
      const objectKey = objectConfig.objectKey;
      
      // Check if any nested property of this object is in searchedItems
      return this.config.searchedItems.some((item: string) => 
        item.startsWith(`${objectKey}.`)
      );
    }

    return false;
  }
}
