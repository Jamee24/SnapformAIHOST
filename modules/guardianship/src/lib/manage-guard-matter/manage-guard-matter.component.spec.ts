import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageGuardMatterComponent } from './manage-guard-matter.component';

describe('ManageGuardMatterComponent', () => {
  let component: ManageGuardMatterComponent;
  let fixture: ComponentFixture<ManageGuardMatterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageGuardMatterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageGuardMatterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
