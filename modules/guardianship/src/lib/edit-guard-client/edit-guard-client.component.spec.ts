import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditGuardClientComponent } from './edit-guard-client.component';

describe('EditGuardClientComponent', () => {
  let component: EditGuardClientComponent;
  let fixture: ComponentFixture<EditGuardClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditGuardClientComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditGuardClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
