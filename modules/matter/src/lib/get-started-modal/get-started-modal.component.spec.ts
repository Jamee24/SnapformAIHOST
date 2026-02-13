import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GetStartedModalComponent } from './get-started-modal.component';

describe('GetStartedModalComponent', () => {
  let component: GetStartedModalComponent;
  let fixture: ComponentFixture<GetStartedModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GetStartedModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GetStartedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
