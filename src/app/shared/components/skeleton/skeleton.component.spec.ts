import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonComponent } from './skeleton.component';

describe('SkeletonComponent', () => {
  let component: SkeletonComponent;
  let fixture: ComponentFixture<SkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to text type', () => {
    expect(component.type).toBe('text');
  });

  it('should default count to 1', () => {
    expect(component.count).toBe(1);
  });

  it('should default animate to true', () => {
    expect(component.animate).toBe(true);
  });

  it('should generate correct items array based on count', () => {
    component.count = 5;
    expect(component.items.length).toBe(5);
  });

  it('should apply circle styles for circle type', () => {
    component.type = 'circle';
    const styles = component.getStyles();
    
    expect(styles['border-radius']).toBe('50%');
    expect(styles['width']).toBe('40px');
    expect(styles['height']).toBe('40px');
  });

  it('should apply text styles for text type', () => {
    component.type = 'text';
    const styles = component.getStyles();
    
    expect(styles['border-radius']).toBe('4px');
    expect(styles['width']).toBe('100%');
    expect(styles['height']).toBe('16px');
  });

  it('should apply rect styles for rect type', () => {
    component.type = 'rect';
    const styles = component.getStyles();
    
    expect(styles['border-radius']).toBe('8px');
    expect(styles['width']).toBe('100%');
    expect(styles['height']).toBe('200px');
  });

  it('should override default width and height with custom values', () => {
    component.width = '250px';
    component.height = '100px';
    const styles = component.getStyles();
    
    expect(styles['width']).toBe('250px');
    expect(styles['height']).toBe('100px');
  });

  it('should override default border radius with custom value', () => {
    component.borderRadius = '12px';
    const styles = component.getStyles();
    
    expect(styles['border-radius']).toBe('12px');
  });

  it('should include animate class when animate is true', () => {
    component.animate = true;
    const classes = component.getClasses();
    
    expect(classes).toContain('skeleton-animate');
  });

  it('should not include animate class when animate is false', () => {
    component.animate = false;
    const classes = component.getClasses();
    
    expect(classes).not.toContain('skeleton-animate');
  });

  it('should render correct number of skeleton items', () => {
    component.count = 3;
    fixture.detectChanges();
    
    const skeletonItems = fixture.nativeElement.querySelectorAll('.skeleton-item');
    expect(skeletonItems.length).toBe(3);
  });

  it('should have accessibility attributes', () => {
    const container = fixture.nativeElement.querySelector('.skeleton-container');
    
    expect(container.getAttribute('role')).toBe('status');
    expect(container.getAttribute('aria-busy')).toBe('true');
  });
});
