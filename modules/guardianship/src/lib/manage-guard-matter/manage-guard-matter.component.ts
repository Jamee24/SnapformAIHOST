import { Component, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileSidebarComponent } from '../profile-sidebar/profile-sidebar.component';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GuardianshipService } from '../guardianship.service';
import { ApiService } from 'src/services/apiService.service';
import { GET_GUARD_MATTER_BY_ID } from 'modules/matter/src/lib/GraphQL/queries';
import { NavigationTabsComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { MatterInfoComponent } from '../matter-info/matter-info.component';
import { Subscription } from 'rxjs';
import { LegalFormGuardianshipComponent } from '../legal-form/legal-form.component';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'kingprobate-manage-guard-matter',
    standalone: true,
    imports: [CommonModule, ProfileSidebarComponent, RouterModule, NavigationTabsComponent, MatterInfoComponent, LegalFormGuardianshipComponent, LegalFormGuardianshipComponent, FormsModule],
    templateUrl: './manage-guard-matter.component.html',
    styleUrls: ['./manage-guard-matter.component.scss'],
})
export class ManageGuardMatterComponent {
    guardMatterId!: string | null;
    userDetails: any;
    private guardianshipDataSubscription!: Subscription;
    
    tabItems = [
        { label: 'Matter Details', route: './detail' },
        { label: 'Survey Forms', route: './survey' },
        { label: 'Legal Forms', route: './legalForm' }
    ];

    constructor(
        private activatedRoute: ActivatedRoute,
        private guardianService: GuardianshipService,
        private _apiService: ApiService,
        private toastService: ToastService
    ) {
       
    }

    ngOnInit() {

        this._apiService.setLoading(true);
        this.activatedRoute.paramMap.subscribe(params => {
            this.guardMatterId = params.get('id');
            localStorage.setItem('guardMatterId', this.guardMatterId!);
        });
        this.getGuardMatterById(this.guardMatterId);
        this.guardianshipDataSubscription = this.guardianService.guardianshipData$.subscribe(
            (data) => {
                if (data) {
                    this.userDetails = data;
                }
            }
        );
    }

    getGuardMatterById(guardMatterId: string | null) {
        this.guardianService.getGuardianshipById(GET_GUARD_MATTER_BY_ID, guardMatterId).subscribe({
            next: (data) => {
                this.userDetails = data?.data?.guardianshipById;
                this.guardianService.setGuardianshipData(this.userDetails);
                this._apiService.setLoading(false);
            },
            error: (error) => {
                this.toastService.error('Something went wrong', 'Error');
                this._apiService.setLoading(false);
            }
        });
    }

    ngOnDestroy(): void {
        if (this.guardianshipDataSubscription) {
            this.guardianshipDataSubscription.unsubscribe();
        }
    }

}