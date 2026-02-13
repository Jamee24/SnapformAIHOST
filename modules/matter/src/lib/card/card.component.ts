import { Component, Input, Output, EventEmitter, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorSchemeDirective, TooltipDirective } from '@kingprobate/modules/shared/ui';
import { IconsComponent } from '@kingprobate/modules/icons';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, ColorSchemeDirective, IconsComponent, TooltipDirective],
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent {
  @Input() item: any;
  @Input() index!: number;
  @Input() hasAvatar!: boolean;
  @Input() hideAction!: boolean;
  @Input() phoneNumberField!: 'primary' | 'secondary' | 'ternary';
  @Input() showStatus!: boolean;
  @Input() hideDeleteAction!: boolean;

  // New Inputs for menu icon and options
  @Input() showMenuIcon: boolean = false;
  @Input() menuOptions: any[] = [];
  @Input() currentAuthMode: string = 'manual';
  @Output() menuOptionSelected = new EventEmitter<any>();

  @Output() editClick = new EventEmitter<number>();
  @Output() deleteClick = new EventEmitter<number>();

  // Local state for menu toggle
  menuOpen: boolean = false;

  constructor(private elementRef: ElementRef) {}

  getAvatarLetters(name: string) {
    if (!name.trim()) {
      return '';
    }
    const nameParts = name.split(' ');
    if (nameParts.length === 1) {
      return nameParts[0].charAt(0).toUpperCase();
    } else {
      const initials = `${nameParts[0].charAt(0).toUpperCase()}${nameParts[nameParts.length - 1].charAt(0).toUpperCase()}`;
      return initials;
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

  handleEditClick(index: number) {
    this.editClick.emit(index);
  }

  handleDeleteClick(index: number) {
    this.deleteClick.emit(index);
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  selectMenuOption(option: any) {
    this.menuOptionSelected.emit({ option, index: this.index, item: this.item });
    this.menuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.menuOpen = false;
    }
  }

}