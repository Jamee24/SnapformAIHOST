import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { moduleMetadata } from '@storybook/angular';
import { Meta } from '@storybook/angular';
import { IconsComponent } from './icons.component';
import { Icons as icons } from './icons';

export const Icons = () => ({
  template: `<i-icon-story></i-icon-story>`,
});

@Component({
  selector: 'i-icon-story',
  template: `
    <div class="gridContainer">
      <div class="flex flex-col items-center" *ngFor="let name of iconNames">
        <span class="h-10 w-10 block">
          <i-icon [name]="name" class="h-10 w-10"></i-icon>
        </span>
        <p>{{ name }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      .gridContainer {
        display: grid;
        grid-template-columns: repeat(auto-fill, 200px);
        gap: 40px;
      }
    `,
  ],
})
class IIconStoryComponent {
  iconNames = [...icons.keys()].sort();
}

export default {
  title: 'Components/Icons',
  component: IconsComponent,
  decorators: [
    moduleMetadata({
      declarations: [IIconStoryComponent],
      imports: [CommonModule, IconsComponent],
    }),
  ],
} as Meta;

// write a function that removes all time information from a date string
