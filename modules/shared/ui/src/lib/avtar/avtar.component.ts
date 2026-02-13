import { ChangeDetectionStrategy, Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avtar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './avtar.component.html',
  styleUrls: ['./avtar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AvtarComponent implements OnInit {

  @Input() name = '';
  @Input() size = 'md';
  @Input() color: string | null = null; // Changed to null to detect when explicitly set

  @Output() colorSelected = new EventEmitter<string>();

  private selectedColor: string = '';

  private sizeMDClass = 'w-[46px] h-[46px] text-sm';
  private sizeSMClass = 'w-8 h-8 text-xs';

  private colorBlue = 'text-sky-500 bg-sky-50 border-sky-500';
  private colorYellow = 'text-amber-500 bg-yellow-50 border-amber-500';
  private colorGreen = 'text-success-400 bg-success-100 border-success-400 ';
  private colorAccent = 'text-accent-400 bg-accent-100 border-accent-400';
  private colorRed = 'text-alert-400 bg-alert-100 border-alert-400';
  private colorPurple = 'text-p-purple-800 bg-p-purple-100 border-p-purple-800';
  private colorPink = 'text-fuchsia-800 bg-pink-50 border-fuchsia-800';
  private colorOrange = 'text-amber-600 bg-orange-50 border-amber-600';

  private availableColors = [
    'blue', 'yellow', 'green', 'accent', 'red', 'purple', 'pink', 'orange'
  ];

  ngOnInit(): void {
    // Determine the color to use and emit it
    this.selectedColor = this.color !== null ? this.color : this.getRandomColor();
    this.colorSelected.emit(this.selectedColor);
  }

  // public initial = '';

  getSizeClass() {
    let classList = '';
    if (this.size === 'sm') {
      classList = this.sizeSMClass;
    } else {
      classList = this.sizeMDClass;
    }
    return classList;
  }

  getColorClass() {
    // Use the selected color that was determined in ngOnInit
    let classList = '';
    switch (this.selectedColor) {
      case 'yellow': {
        classList = this.colorYellow;
        break;
      }
      case 'green': {
        classList = this.colorGreen;
        break;
      }
      case 'accent': {
        classList = this.colorAccent;
        break;
      }
      case 'red': {
        classList = this.colorRed;
        break;
      }
      case 'purple': {
        classList = this.colorPurple;
        break;
      }
      case 'pink': {
        classList = this.colorPink;
        break;
      }
      case 'orange': {
        classList = this.colorOrange;
        break;
      }
      default: {
        classList = this.colorBlue;
        break;
      }
    }
    return classList;
  }

  private getRandomColor(): string {
    const randomIndex = Math.floor(Math.random() * this.availableColors.length);
    return this.availableColors[randomIndex];
  }

  getInitial(): string {
    const names = this.name.split(' ')
    let initials = names[0].substring(0, 1).toUpperCase();

    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  }
}
