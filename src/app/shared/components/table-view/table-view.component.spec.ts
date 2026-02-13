import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableViewComponent } from './table-view.component';

describe('TableViewComponent', () => {
  let component: TableViewComponent;
  let fixture: ComponentFixture<TableViewComponent>;

  const mockConfig: any = {
    headers: ['Name', 'Age', 'Status'],
    columns: ['name', 'age', 'status'],
    data: [
      { name: 'John Doe', age: 30, status: 'Active' },
      { name: 'Jane Smith', age: 25, status: 'Inactive' },
      { name: 'Bob Johnson', age: 35, status: 'Active' }
    ],
    searchedItems: ['name', 'status'],
    sortingItems: ['Name', 'Age'],
    clickableItems: ['name']
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableViewComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TableViewComponent);
    component = fixture.componentInstance;
    component.config = mockConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display all rows initially', () => {
    expect(component.displayData.length).toBe(3);
  });

  it('should filter data based on search query', () => {
    component.config = {
      ...mockConfig,
      searchQuery: 'John'
    };
    component.ngOnChanges({
      config: {
        currentValue: component.config,
        previousValue: mockConfig,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.displayData.length).toBe(2); // John Doe and Bob Johnson
  });

  it('should identify sortable columns correctly', () => {
    expect(component.isSortable('Name')).toBe(true);
    expect(component.isSortable('Age')).toBe(true);
    expect(component.isSortable('Status')).toBe(false);
  });

  it('should identify clickable columns correctly', () => {
    expect(component.isClickable('name')).toBe(true);
    expect(component.isClickable('age')).toBe(false);
  });

  it('should emit rowClick event when clickable cell is clicked', () => {
    spyOn(component.rowClick, 'emit');
    const row = mockConfig.data[0];
    
    component.onCellClick(row, 'name');
    
    expect(component.rowClick.emit).toHaveBeenCalledWith(row);
  });

  it('should not emit rowClick for non-clickable cells', () => {
    spyOn(component.rowClick, 'emit');
    const row = mockConfig.data[0];
    
    component.onCellClick(row, 'age');
    
    expect(component.rowClick.emit).not.toHaveBeenCalled();
  });

  it('should toggle sort direction on header click', () => {
    component.onHeaderClick('Name');
    expect(component.sortColumn).toBe('Name');
    expect(component.sortDirection).toBe('asc');

    component.onHeaderClick('Name');
    expect(component.sortDirection).toBe('desc');

    component.onHeaderClick('Name');
    expect(component.sortDirection).toBe('asc');
  });
});
