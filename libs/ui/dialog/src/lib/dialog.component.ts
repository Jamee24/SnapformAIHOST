import { Component, EventEmitter, HostBinding, Inject, Input, Output, ViewEncapsulation } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { DialogPosition, DialogSize } from './dialog.type';
import { IconsComponent } from '@kingprobate/modules/icons';

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss'],
  // animations: [SlideUpAnimation, FadeInDelay],
  encapsulation: ViewEncapsulation.None
})
export class DialogComponent {
  
  @Input() size: DialogSize | '' = 'md';
  @Input() position: DialogPosition | '' = 'top';
  @Input() dialogTitle = '';
  @Input() dialogHeaderContent = '';
  @Input() hideHeader = false;
  @HostBinding("class.cg-modal") baseClass = true;
  @HostBinding('class.cg-modal-show') @Input() isOpen = false;
  @Output() closed = new EventEmitter<void>();

  constructor(@Inject(DOCUMENT) private document: Document) {}

  closeModal(): void {
    this.isOpen = false;
    this.document.body.classList.remove('tw-overflow-hidden');
    this.closed.emit();
  }

  openModal(): void {
    this.isOpen = true;
    this.document.body.classList.add('tw-overflow-hidden');
  }
  
}
