import { TestBed } from '@angular/core/testing';

import { LegalOfficeService } from './admin.service';

describe('LegalOfficeService', () => {
  let service: LegalOfficeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LegalOfficeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
