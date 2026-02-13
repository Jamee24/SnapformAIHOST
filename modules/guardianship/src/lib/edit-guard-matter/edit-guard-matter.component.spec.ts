import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditGuardMatterComponent } from './edit-guard-matter.component';

describe('EditGuardMatterComponent', () => {
  let component: EditGuardMatterComponent;
  let fixture: ComponentFixture<EditGuardMatterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditGuardMatterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditGuardMatterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
