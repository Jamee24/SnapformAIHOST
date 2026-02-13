import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmPopUpComponent } from './confirm-popup.component';


describe('ConfirmPopUpComponent', () => {
    let component: ConfirmPopUpComponent;
    let fixture: ComponentFixture<ConfirmPopUpComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ConfirmPopUpComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ConfirmPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
