import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransferRealAssetComponent } from './transfer-real-asset.component';

describe('TransferRealAssetComponent', () => {
  let component: TransferRealAssetComponent;
  let fixture: ComponentFixture<TransferRealAssetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransferRealAssetComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TransferRealAssetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
