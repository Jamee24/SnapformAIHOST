import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatterInfoComponent } from '../matter-info/matter-info.component';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';

@Component({
  selector: 'kingprobate-guard-detail',
  standalone: true,
  imports: [CommonModule, MatterInfoComponent, MatDatepickerModule, MatNativeDateModule],
  templateUrl: './guard-detail.component.html',
  styleUrls: ['./guard-detail.component.scss'],
})
export class GuardDetailComponent {}