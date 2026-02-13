import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardDetailComponent } from './guard-detail.component';

describe('GuardDetailComponent', () => {
  let component: GuardDetailComponent;
  let fixture: ComponentFixture<GuardDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
