import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssetTransferringComponent } from './asset-transferring.component';

describe('AssetTransferringComponent', () => {
  let component: AssetTransferringComponent;
  let fixture: ComponentFixture<AssetTransferringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetTransferringComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AssetTransferringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
