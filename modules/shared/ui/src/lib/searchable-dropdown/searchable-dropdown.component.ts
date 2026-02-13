import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  SimpleChanges,
  ViewChild,
  AfterViewChecked,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-searchable-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchable-dropdown.component.html',
  styleUrls: ['./searchable-dropdown.component.scss'],
})
export class SearchableDropdownComponent implements AfterViewChecked {
  @Input() items: any[] = [];
  @Input() displayKey!: string;
  @Input() valueKey!: string;
  @Input() isSelected: any = null;
  @Input() position: 'top' | 'bottom' = 'bottom';
  @Input() required: boolean = false;
    @Input() placeholder: string = 'Select an option';
    @Input() readonly: boolean = false;
  @Output() valueSelected: EventEmitter<any> = new EventEmitter();

  @ViewChild('dropdownList', { static: false }) dropdownList!: ElementRef;

  searchTerm: string = '';
  selectedValue: any = null;
  filteredItems: any[] = [];
  dropdownOpen = false;
  hasError: boolean = false;
  shouldScrollToSelected = false;

  constructor(private elementRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isSelected']) {
      this.selectedValue = changes['isSelected'].currentValue;
    }
    if (changes['items'] && this.items) {
      this.filteredItems = [...this.items];
      if (this.isSelected !== null) {
        const selectedItem = this.items.find(
          (item) => item[this.valueKey] === this.isSelected
        );
        if (selectedItem) {
          this.selectedValue = selectedItem[this.valueKey];
        }
      }
    }
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
    if (!this.dropdownOpen) {
      this.searchTerm = '';
      this.filteredItems = [...this.items];
      this.validateSelection();
    } else {
      // When opening, set flag to scroll to selected item
      this.shouldScrollToSelected = true;
    }
  }

  filterItems(searchTerm: string): void {
    if (!searchTerm) {
      this.filteredItems = [...this.items];
    } else {
      const lowerSearchTerm = searchTerm.toLowerCase();
      this.filteredItems = this.items.filter((item) =>
        item[this.displayKey]?.toLowerCase().includes(lowerSearchTerm)
      );
    }
  }

  selectItem(item: any): void {
    this.selectedValue = item[this.valueKey];
    this.valueSelected.emit(item[this.valueKey]);
    this.toggleDropdown();
  }

  validateSelection(): void {
    if (this.required && !this.selectedValue) {
      this.hasError = true;
    } else {
      this.hasError = false;
    }
  }

  onEnterPress(): void {
    if (this.filteredItems.length > 0) {
      this.selectItem(this.filteredItems[0]);
    }
  }

  get selectedItemDisplay(): string {
    if (this.selectedValue !== null) {
      const selectedItem = this.items?.find(
        (item) => item[this.valueKey] === this.selectedValue
      );
      return selectedItem ? selectedItem[this.displayKey] : this.placeholder;
    }
    return this.placeholder;
  }

  clearSearch(event: MouseEvent): void {
    event.stopPropagation();
    this.searchTerm = '';
    this.filteredItems = [...this.items];
    if (!this.dropdownOpen) {
      this.toggleDropdown();
    }
  }

  @HostListener('document:click', ['$event.target'])
  handleOutsideClick(target: HTMLElement): void {
    if (this.dropdownOpen && !this.elementRef.nativeElement.contains(target)) {
      this.dropdownOpen = false;
      this.validateSelection();
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToSelected && this.dropdownList && this.selectedValue !== null) {
      this.scrollToSelectedItem();
      this.shouldScrollToSelected = false;
    }
  }

  private scrollToSelectedItem(): void {
    const listElement = this.dropdownList.nativeElement;
    const selectedElement = listElement.querySelector('.selected');
    
    if (selectedElement) {
      // Calculate the position to center the selected item
      const listHeight = listElement.offsetHeight;
      const itemHeight = selectedElement.offsetHeight;
      const itemOffsetTop = (selectedElement as HTMLElement).offsetTop;
      
      // Calculate scroll position to center the selected item
      const scrollTop = itemOffsetTop - (listHeight / 2) + (itemHeight / 2);
      
      listElement.scrollTop = Math.max(0, scrollTop);
    }
  }
}