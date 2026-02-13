import { TestBed } from '@angular/core/testing';

import { IconService } from './icons.service';
import { ICONS } from './icons';
import { IconsComponent } from './icons.component';

describe('IconService', () => {
  let service: IconService;
  const icons = new Map([['foo', 'bar']]);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IconsComponent],
      providers: [{ provide: ICONS, useValue: icons }],
    });
    service = TestBed.inject(IconService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should throw when the icon name is not found', () => {
    expect(() => service.makeSvg('you-shall-not-pass')).toThrow();
  });

  it('should throw when the icon markup does not have an svg tag', () => {
    expect(() => service.makeSvg('foo')).toThrow();
  });
});
