import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-sub-header',
  standalone: true,
  imports: [ CommonModule, FormsModule ],
  templateUrl: './sub-header.component.html',
  styleUrls: ['./sub-header.component.scss'],
})
export class SubHeaderComponent {
  @Input() config: any;
  @Output() selectedView = new EventEmitter<'grid' | 'table'>();
  @Output() inputChange = new EventEmitter<string>();
  activeView: 'grid' | 'table' = "grid";
  inputValue: string = '';

  toggleView(view: 'grid' | 'table') {
    this.activeView = view
    this.selectedView.emit(view);
  }

  onInputChange(event: any) {
    this.inputChange.emit(this.inputValue);
  }

  resetInput() {
    this.inputValue = '';
    this.inputChange.emit(this.inputValue); // Emit the reset value if necessary
  }

}
