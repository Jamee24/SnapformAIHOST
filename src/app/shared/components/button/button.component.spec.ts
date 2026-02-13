import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;
  let buttonElement: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    buttonElement = fixture.debugElement.query(By.css('button'));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display label text', () => {
    component.label = 'Test Button';
    fixture.detectChanges();
    
    const buttonText = buttonElement.nativeElement.textContent.trim();
    expect(buttonText).toContain('Test Button');
  });

  it('should apply primary variant classes by default', () => {
    expect(component.variantClasses).toContain('bg-[#0D99FF]');
  });

  it('should apply secondary variant classes', () => {
    component.variant = 'secondary';
    fixture.detectChanges();
    
    expect(component.variantClasses).toContain('bg-white');
    expect(component.variantClasses).toContain('border-gray-300');
  });

  it('should apply danger variant classes', () => {
    component.variant = 'danger';
    fixture.detectChanges();
    
    expect(component.variantClasses).toContain('bg-red-600');
  });

  it('should emit clickEvent when clicked', () => {
    spyOn(component.clickEvent, 'emit');
    
    buttonElement.nativeElement.click();
    
    expect(component.clickEvent.emit).toHaveBeenCalled();
  });

  it('should not emit clickEvent when disabled', () => {
    component.disabled = true;
    fixture.detectChanges();
    spyOn(component.clickEvent, 'emit');
    
    component.onClick(new Event('click'));
    
    expect(component.clickEvent.emit).not.toHaveBeenCalled();
  });

  it('should apply disabled classes when disabled', () => {
    component.disabled = true;
    fixture.detectChanges();
    
    expect(component.variantClasses).toContain('opacity-50');
    expect(component.variantClasses).toContain('cursor-not-allowed');
  });

  it('should have button type="button"', () => {
    expect(buttonElement.nativeElement.type).toBe('button');
  });

  it('should set iconPosition to left by default', () => {
    expect(component.iconPosition).toBe('left');
  });
});
