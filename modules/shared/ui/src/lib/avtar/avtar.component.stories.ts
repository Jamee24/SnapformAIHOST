import { Meta } from '@storybook/angular';
import { AvtarComponent } from './avtar.component';

export default {
  title: 'Components/Avtars',
  component: AvtarComponent,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
    color: { control: 'select', options: ['blue', 'yellow', 'green', 'accent', 'red', 'purple', 'pink', 'orange'] }
  }
} as Meta<AvtarComponent>;

export const Primary = {
  render: (args: AvtarComponent) => ({
    props: args,
  }),
  args: {
    name: 'Jhon Doe',
    size: 'md',
    color: 'blue'
  },
};
