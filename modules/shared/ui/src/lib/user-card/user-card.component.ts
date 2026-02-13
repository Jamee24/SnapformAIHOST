import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvtarComponent } from '../avtar/avtar.component';
import { IconsComponent } from '@kingprobate/modules/icons';

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [CommonModule, AvtarComponent, IconsComponent],
  templateUrl: './user-card.component.html',
  styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent {

  @Input() name = '';
  @Input() email = '';
  @Input() hasEdit = true;
  @Input() hasAvatar = true;
  @Output() emitEditClickEvent = new EventEmitter<boolean>();


  edit() {
    this.emitEditClickEvent.emit(true);
  }

}
