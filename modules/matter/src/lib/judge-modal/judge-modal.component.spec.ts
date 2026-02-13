import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JudgeModalComponent } from './judge-modal.component';

describe('JudgeModalComponent', () => {
  let component: JudgeModalComponent;
  let fixture: ComponentFixture<JudgeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JudgeModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JudgeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
