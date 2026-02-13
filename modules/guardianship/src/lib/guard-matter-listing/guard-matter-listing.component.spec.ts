import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardMatterListingComponent } from './guard-matter-listing.component';

describe('GuardMatterListingComponent', () => {
  let component: GuardMatterListingComponent;
  let fixture: ComponentFixture<GuardMatterListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardMatterListingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardMatterListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
