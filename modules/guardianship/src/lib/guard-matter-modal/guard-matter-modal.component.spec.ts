import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardMatterModalComponent } from './guard-matter-modal.component';

describe('GuardMatterModalComponent', () => {
  let component: GuardMatterModalComponent;
  let fixture: ComponentFixture<GuardMatterModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardMatterModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardMatterModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
