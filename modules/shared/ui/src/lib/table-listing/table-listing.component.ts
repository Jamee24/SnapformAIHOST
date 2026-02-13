import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterPipe } from '../pipes/filter.pipe';

@Component({
  selector: 'app-table-listing',
  standalone: true,
  imports: [CommonModule, FilterPipe],
  templateUrl: './table-listing.component.html',
  styleUrls: ['./table-listing.component.scss']
})
export class TableListingComponent implements OnChanges {
  @Input() tableData!: any;
  @Output() btnClick = new EventEmitter<any>();
  @Output() documentClick = new EventEmitter<any>();
  @Input() symbolInfo: any;
  @Input() tableName!: string;
  @Input() filterData: any;
  @Input() hideDeleteAction!: boolean;
  @Input() primaryIndex!: number;
  @Output() editClick = new EventEmitter<number>();
  @Output() deleteClick = new EventEmitter<number>();
  // Dynamically inferred headers from tableBody keys
  inferredHeaders: string[] = [];

  // Called whenever tableData changes
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableData']) {
      this.inferHeaders();
    }
  }

  formatPhoneNumber(phoneNumber: string): string {
    // Assuming the phone number is a string of digits
    const cleaned = ('' + phoneNumber).replace(/\D/g, '');
    const match = cleaned.match(/(\d{3})(\d{3})(\d{4})/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneNumber; // Return unformatted if not valid
  }

  // Infer headers based on tableBody keys
  private inferHeaders() {
    if (this.tableData!=undefined && this.tableData.tableBody.length > 0) {
      this.inferredHeaders = Object.keys(this.tableData.tableBody[0]);
    }
  }

  // Function to get cell data for a given row and header
  getCellData(row: any, header: string): any {
    return row[header] ? row[header] : '-';
  }

  // Determine if the file is an image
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

  handleEditClick(index: number) {
    this.editClick.emit(index);
  }

  handleDeleteClick(index: number) {
    this.deleteClick.emit(index);
  }
  
  handleDocumentClick(event: any) {
    this.documentClick.emit(event);
  }

}