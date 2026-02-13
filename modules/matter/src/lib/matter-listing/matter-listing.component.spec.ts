import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatterListingComponent } from './matter-listing.component';

describe('MatterListingComponent', () => {
  let component: MatterListingComponent;
  let fixture: ComponentFixture<MatterListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MatterListingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MatterListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
