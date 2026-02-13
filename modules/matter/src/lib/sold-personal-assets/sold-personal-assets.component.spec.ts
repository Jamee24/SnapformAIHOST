import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoldPersonalAssetsComponent } from './sold-personal-assets.component';

describe('SoldPersonalAssetsComponent', () => {
  let component: SoldPersonalAssetsComponent;
  let fixture: ComponentFixture<SoldPersonalAssetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoldPersonalAssetsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SoldPersonalAssetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
