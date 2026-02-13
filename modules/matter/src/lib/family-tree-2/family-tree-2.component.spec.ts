import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FamilyTree2Component } from './family-tree-2.component';


describe('LegalFormComponent', () => {
    let component: FamilyTree2Component;
    let fixture: ComponentFixture<FamilyTree2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        declarations: [FamilyTree2Component],
    }).compileComponents();

      fixture = TestBed.createComponent(FamilyTree2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
