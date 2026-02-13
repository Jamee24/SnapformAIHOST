import { FormatterPipe } from '../pipe/formatter.pipe';

describe('FormatterPipe', () => {
  it('create an instance', () => {
    const pipe = new FormatterPipe();
    expect(pipe).toBeTruthy();
  });
});
