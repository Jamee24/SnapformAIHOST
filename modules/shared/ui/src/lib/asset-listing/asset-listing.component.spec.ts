import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssetListingComponent } from './asset-listing.component';

describe('AssetListingComponent', () => {
  let component: AssetListingComponent;
  let fixture: ComponentFixture<AssetListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetListingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AssetListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
