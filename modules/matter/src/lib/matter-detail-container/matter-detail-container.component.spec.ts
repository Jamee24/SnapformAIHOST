import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatterDetailContainerComponent } from './matter-detail-container.component';

describe('MatterDetailContainerComponent', () => {
  let component: MatterDetailContainerComponent;
  let fixture: ComponentFixture<MatterDetailContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MatterDetailContainerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatterDetailContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
