/* eslint-disable @angular-eslint/directive-selector */
import { Directive, ElementRef, Input, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { FeatureFlagService } from './feature-flag.service';

@Directive({
    selector: "[removeIfFeatureOffStandAlone]",
    standalone: true,
})
export class RemoveIfFeatureOffStandAloneDirective implements OnInit, OnDestroy {
    @Input('removeIfFeatureOffStandAlone') featureName: string = '';
    private checkInterval: any;

    constructor(
        private el: ElementRef, 
        private featureFlagService: FeatureFlagService,
        private renderer: Renderer2
    ) {}

    ngOnInit() {
        this.startFeatureCheck();
    }

    ngOnDestroy() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }

    private startFeatureCheck() {
        // Continuously check feature flag status
        this.checkInterval = setInterval(() => {
            if (this.featureFlagService['isInitialized']) {
                this.updateElementVisibility();
            }
        }, 100);
    }

    private updateElementVisibility() {
        const isEnabled = this.featureFlagService.isFeatureOn(this.featureName);
        if (isEnabled) {
            this.renderer.setStyle(this.el.nativeElement, 'display', 'block');
        } else {
            this.renderer.setStyle(this.el.nativeElement, 'display', 'none');
        }
    }
}