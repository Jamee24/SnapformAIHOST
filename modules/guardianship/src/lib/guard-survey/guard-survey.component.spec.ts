import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardSurveyComponent } from './guard-survey.component';

describe('GuardSurveyComponent', () => {
  let component: GuardSurveyComponent;
  let fixture: ComponentFixture<GuardSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardSurveyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
