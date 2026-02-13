import { Component, EventEmitter, Input, Output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { COUNTIES } from 'modules/matter/src/lib/matters.constant';
import { STATES } from 'modules/add-matter/src/lib/matter.constants';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';

@Component({
  selector: 'app-multi-choice-dropdown',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SearchableDropdownComponent, NumericDirective],
  templateUrl: './multi-choice-dropdown.component.html',
  styleUrls: ['./multi-choice-dropdown.component.scss'],
})
export class MultiChoiceDropdownComponent {
  @Input() options: { name: string, county: string, streetAddress: string, city: string, state: string, zip: string, relationship: any }[] = [];
  @Input() isMandatory = false;
  @Input() selectedData = [];
  @Output() selectedItems = new EventEmitter<any[]>();

  selectedOptions: { name: string, county: string, streetAddress: string, city: string, state: string, zip: string, relationship: any }[] = [];
  showNewTransfereeForm = false;
  newTransfereeForm: FormGroup;
  dropdownOpen = false;
  states = STATES;
  counties = COUNTIES;
  fieldTouched = false;

  constructor(private fb: FormBuilder) {
    this.newTransfereeForm = this.fb.group({
      name: ['', Validators.required],
      streetAddress: ['', Validators.required],
      city: ['', Validators.required],
      county: ['Franklin'],
      state: ['OH', Validators.required],
      relationship: ['Others', Validators.required],
      zip: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(5)]],
    });
  }
  
  ngOnInit() {
    this.selectedOptions = this.selectedData;
  }

  onStateSelect(event: any) {
    this.newTransfereeForm.get('state')?.setValue(event);
    if (event === 'OH') {
      this.newTransfereeForm.get('county')?.setValue('Franklin'); // Set county to "Franklin" for Ohio
    } else {
      this.newTransfereeForm.get('county')?.setValue(''); // Clear county for other states
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
    this.fieldTouched = true;
  }

  onSelectionChange(option: any) {
    if (option.value === 'add-new') {
      this.showNewTransfereeForm = true;
      this.dropdownOpen = false;
    } else {
      const index = this.selectedOptions.findIndex(selected => selected.name === option.name);
      if (index > -1) {
        this.selectedOptions.splice(index, 1);
      } else {
        this.selectedOptions.push(option);
      }
      this.selectedItems.emit(this.selectedOptions);
    }
  }

  saveNewTransferee() {
    if (this.newTransfereeForm.valid) {
      const newTransferee = {
        name: this.newTransfereeForm.get('name')?.value,
        county: this.newTransfereeForm.get('county')?.value,
        streetAddress: this.newTransfereeForm.get('streetAddress')?.value,
        city: this.newTransfereeForm.get('city')?.value,
        state: this.newTransfereeForm.get('state')?.value,
        zip: this.newTransfereeForm.get('zip')?.value,
        relationship: this.newTransfereeForm.get('relationship')?.value
      };
      this.selectedOptions.push(newTransferee);
      this.selectedItems.emit(this.selectedOptions);
      this.showNewTransfereeForm = false;
      this.newTransfereeForm.reset({
        county: 'Franklin',
        state: 'OH',
        relationship: 'Others'
      });
    }
  }

  cancelNewTransfereeForm() {
    this.showNewTransfereeForm = false;
    this.newTransfereeForm.reset({
      county: 'Franklin',
      state: 'OH',
      relationship: 'Others'
    });
  }

  getDisplayText(option: any): string {
    return option.relationship ? `${option.name} | ${option.relationship}` : option.name;
  }

  isSelected(option: any): boolean {
    return this.selectedOptions.some(selected => selected.name === option.name);
  }

  removeSelectedOption(option: any) {
    const index = this.selectedOptions.findIndex(selected => selected.name === option.name);
    if (index > -1) {
      this.selectedOptions.splice(index, 1);
      this.selectedItems.emit(this.selectedOptions);
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.custom-dropdown')) {
      this.dropdownOpen = false;
    }
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }
}
