import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegalFormGuardianshipComponent } from './legal-form.component';


describe('ManageGuardMatterComponent', () => {
    let component: LegalFormGuardianshipComponent;
    let fixture: ComponentFixture<LegalFormGuardianshipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [LegalFormGuardianshipComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(LegalFormGuardianshipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
