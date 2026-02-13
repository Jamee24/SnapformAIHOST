import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransferVehicleModalComponent } from './transfer-vehicle-modal.component';

describe('LocationModalComponent', () => {
    let component: TransferVehicleModalComponent;
    let fixture: ComponentFixture<TransferVehicleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [TransferVehicleModalComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(TransferVehicleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
