import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoldVehicleComponent } from './sold-vehicle.component';

describe('SoldVehicleComponent', () => {
  let component: SoldVehicleComponent;
  let fixture: ComponentFixture<SoldVehicleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoldVehicleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SoldVehicleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
