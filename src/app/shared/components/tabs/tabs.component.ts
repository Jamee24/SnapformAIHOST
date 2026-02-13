import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss']
})
export class TabsComponent implements OnInit {
  /** Array of tabs to display */
  @Input() tabs: any = [];
  
  /** Currently active tab key */
  @Input() activeKey?: string;
  
  /** Emits the selected tab when clicked */
  @Output() tabChange = new EventEmitter<any>();
  
  /** Internal tracking of active tab key */
  currentActiveKey: string = '';

  ngOnInit(): void {
    // Set initial active tab
    if (this.activeKey) {
      this.currentActiveKey = this.activeKey;
    } else if (this.tabs.length > 0) {
      // Default to first tab if no activeKey provided
      this.currentActiveKey = this.tabs[0].key;
    }
  }

  /**
   * Handles tab click event
   * @param tab The clicked tab item
   */
  onTabClick(tab: any): void {
    if (tab.disabled) {
      return;
    }
    
    this.currentActiveKey = tab.key;
    this.tabChange.emit(tab);
  }

  /**
   * Checks if a tab is currently active
   * @param key The tab key to check
   */
  isActive(key: string): boolean {
    return this.currentActiveKey === key;
  }
}
