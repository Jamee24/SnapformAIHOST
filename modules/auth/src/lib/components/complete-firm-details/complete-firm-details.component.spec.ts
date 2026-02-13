import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompleteFirmDetailsComponent } from './complete-firm-details.component';

describe('CompleteFirmDetailsComponent', () => {
  let component: CompleteFirmDetailsComponent;
  let fixture: ComponentFixture<CompleteFirmDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CompleteFirmDetailsComponent]
    });
    fixture = TestBed.createComponent(CompleteFirmDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
