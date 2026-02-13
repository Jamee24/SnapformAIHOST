import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * SkeletonComponent
 * A reusable skeleton loader component for displaying loading states
 * 
 * @example Avatar/Circle
 * <app-skeleton type="circle" width="40px" height="40px"></app-skeleton>
 * 
 * @example Text rows (e.g., table loading)
 * <app-skeleton type="text" [count]="5" width="100%"></app-skeleton>
 * 
 * @example Card/Rectangle
 * <app-skeleton type="rect" width="300px" height="200px"></app-skeleton>
 */
@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton.component.html',
  styleUrls: ['./skeleton.component.scss']
})
export class SkeletonComponent {
  /** Shape type of the skeleton */
  @Input() type: 'circle' | 'text' | 'rect' = 'text';
  
  /** Width of the skeleton (CSS value) */
  @Input() width?: string;
  
  /** Height of the skeleton (CSS value) */
  @Input() height?: string;
  
  /** Number of skeleton items to render */
  @Input() count: number = 1;
  
  /** Custom border radius (CSS value) */
  @Input() borderRadius?: string;
  
  /** Whether to show shimmer animation */
  @Input() animate: boolean = true;

  /**
   * Get array for *ngFor iteration based on count
   */
  get items(): number[] {
    return Array(this.count).fill(0).map((_, i) => i);
  }

  /**
   * Get computed styles for skeleton item based on type and inputs
   */
  getStyles(): { [key: string]: string } {
    const styles: { [key: string]: string } = {};

    // Set width
    if (this.width) {
      styles['width'] = this.width;
    } else {
      // Default widths by type
      if (this.type === 'circle') {
        styles['width'] = '40px';
      } else if (this.type === 'text') {
        styles['width'] = '100%';
      } else if (this.type === 'rect') {
        styles['width'] = '100%';
      }
    }

    // Set height
    if (this.height) {
      styles['height'] = this.height;
    } else {
      // Default heights by type
      if (this.type === 'circle') {
        styles['height'] = '40px';
      } else if (this.type === 'text') {
        styles['height'] = '16px';
      } else if (this.type === 'rect') {
        styles['height'] = '200px';
      }
    }

    // Set border radius
    if (this.borderRadius) {
      styles['border-radius'] = this.borderRadius;
    } else {
      // Default border radius by type
      if (this.type === 'circle') {
        styles['border-radius'] = '50%';
      } else if (this.type === 'text') {
        styles['border-radius'] = '4px';
      } else if (this.type === 'rect') {
        styles['border-radius'] = '8px';
      }
    }

    return styles;
  }

  /**
   * Get CSS classes for skeleton item
   */
  getClasses(): string {
    const classes = ['skeleton-item'];
    
    if (this.animate) {
      classes.push('skeleton-animate');
    }
    
    return classes.join(' ');
  }
}
