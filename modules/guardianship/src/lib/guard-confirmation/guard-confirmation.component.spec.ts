import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardConfirmationComponent } from './guard-confirmation.component';

describe('GuardConfirmationComponent', () => {
  let component: GuardConfirmationComponent;
  let fixture: ComponentFixture<GuardConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardConfirmationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
