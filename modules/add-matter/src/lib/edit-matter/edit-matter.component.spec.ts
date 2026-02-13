import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditMatterComponent } from './edit-matter.component';

describe('EditMatterComponent', () => {
  let component: EditMatterComponent;
  let fixture: ComponentFixture<EditMatterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditMatterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditMatterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have isVisible property defined', () => {
    expect((component as any).isVisible).toBeDefined();
  });
});
