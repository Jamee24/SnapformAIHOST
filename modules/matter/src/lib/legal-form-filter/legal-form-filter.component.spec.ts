import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegalFormFilterComponent } from './legal-form-filter.component';

describe('MatterFilterComponent', () => {
  let component: LegalFormFilterComponent;
    let fixture: ComponentFixture<LegalFormFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [LegalFormFilterComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(LegalFormFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
