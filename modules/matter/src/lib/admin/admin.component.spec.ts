import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegalOfficeComponent } from './admin.component';

describe('LegalOfficeComponent', () => {
  let component: LegalOfficeComponent;
  let fixture: ComponentFixture<LegalOfficeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalOfficeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LegalOfficeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
