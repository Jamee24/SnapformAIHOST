import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabsComponent } from './tabs.component';
import { TabItem } from './tab-item.interface';

describe('TabsComponent', () => {
  let component: TabsComponent;
  let fixture: ComponentFixture<TabsComponent>;

  const mockTabs: TabItem[] = [
    { label: 'Probate', key: 'probate', count: 10 },
    { label: 'Guardianship', key: 'guardianship', count: 5 },
    { label: 'Settings', key: 'settings' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TabsComponent);
    component = fixture.componentInstance;
    component.tabs = mockTabs;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set first tab as active by default', () => {
    expect(component.currentActiveKey).toBe('probate');
  });

  it('should set active tab based on activeKey input', () => {
    component.activeKey = 'guardianship';
    component.ngOnInit();
    expect(component.currentActiveKey).toBe('guardianship');
  });

  it('should emit tabChange event when tab is clicked', () => {
    spyOn(component.tabChange, 'emit');
    const secondTab = mockTabs[1];
    
    component.onTabClick(secondTab);
    
    expect(component.tabChange.emit).toHaveBeenCalledWith(secondTab);
    expect(component.currentActiveKey).toBe('guardianship');
  });

  it('should not change tab when disabled tab is clicked', () => {
    const disabledTab: TabItem = { label: 'Disabled', key: 'disabled', disabled: true };
    component.tabs = [...mockTabs, disabledTab];
    spyOn(component.tabChange, 'emit');
    
    component.onTabClick(disabledTab);
    
    expect(component.tabChange.emit).not.toHaveBeenCalled();
  });

  it('should correctly identify active tab', () => {
    component.currentActiveKey = 'probate';
    expect(component.isActive('probate')).toBe(true);
    expect(component.isActive('guardianship')).toBe(false);
  });
});
