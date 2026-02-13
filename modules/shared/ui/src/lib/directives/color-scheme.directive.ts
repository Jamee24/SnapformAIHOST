import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[appColorScheme]',
  standalone: true // Marking the directive as standalone
})
export class ColorSchemeDirective implements OnInit {
  private colorSchemes = [
    { borderColor: '#712D9F', backgroundColor: '#F6EFFB', textColor: '#712D9F' },
    { borderColor: '#0D99FF', backgroundColor: '#F1F9FF', textColor: '#0D99FF' },
    { borderColor: '#FFAD0A', backgroundColor: '#FFF7E7', textColor: '#FFAD0A' },
    { borderColor: '#CC8A08', backgroundColor: '#FFF7E7', textColor: '#CC8A08' },
  ];

  @Input() set appColorScheme(index: number) {
    this.setStyles(index);
  }

  constructor(private el: ElementRef) {}

  ngOnInit() {}

  private setStyles(index: number) {
    const scheme = this.colorSchemes[index % this.colorSchemes.length];
    const element = this.el.nativeElement;

    element.style.setProperty('border-color', scheme.borderColor);
    element.style.setProperty('background-color', scheme.backgroundColor);
    element.style.setProperty('color', scheme.textColor);
  }
}