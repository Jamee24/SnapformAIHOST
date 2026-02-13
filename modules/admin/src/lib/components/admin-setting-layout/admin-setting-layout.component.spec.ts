import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSettingLayoutComponent } from './admin-setting-layout.component';

describe('AdminSettingLayoutComponent', () => {
  let component: AdminSettingLayoutComponent;
  let fixture: ComponentFixture<AdminSettingLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSettingLayoutComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSettingLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
