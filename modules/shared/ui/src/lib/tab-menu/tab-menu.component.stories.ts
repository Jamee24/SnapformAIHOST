import { Meta } from '@storybook/angular';
import { TabMenuComponent } from './tab-menu.component';

export default {
  title: 'Components/Tabs',
  component: TabMenuComponent,
  argTypes: { tabTypeCase: { control: 'radio', options: [1, 2] } }
} as Meta<TabMenuComponent>;

export const Primary = {
  render: (args: TabMenuComponent) => ({
    props: args,
  }),
  args: {
    tabItems: [{
      name: 'Active',
      count: 20,
      icon: 'profile',
      navLink: '',
      isActiveTab: true,
    },
    {
      name: 'Closed',
      count: 20,
      icon: 'profile',
      navLink: '',
      isActiveTab: false,
    }],
    showCounts: true,
    selectedTab: 0,
    tabTypeCase: 1,
  },
};

// export const Button = {
//   render: (args: TabMenuComponent) => ({
//     props: args,
//   }),
//   args: {
//     tabItems: [{
//       name: 'Active',
//       count: 20,
//       icon: 'profile'
//     },
//     {
//       name: 'Closed',
//       count: 20,
//       icon: 'profile'
//     }],
//     showCounts: true,
//     selectedTab: 0,
//     tabTypeCase: 2,
//   },
// };
