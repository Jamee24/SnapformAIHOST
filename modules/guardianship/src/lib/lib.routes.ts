import { Route } from '@angular/router';
import { GuardMatterListingComponent } from './guard-matter-listing/guard-matter-listing.component';
import { ManageGuardMatterComponent } from './manage-guard-matter/manage-guard-matter.component';
import { GuardDetailComponent } from './guard-detail/guard-detail.component';
import { GuardSurveyComponent } from './guard-survey/guard-survey.component';
import { LegalFormGuardianshipComponent } from './legal-form/legal-form.component';

export const guardianshipRoutes: Route[] = [
  { path: '', pathMatch: 'full', component: GuardMatterListingComponent },
  {
    path: ':id',
    component: ManageGuardMatterComponent,
    children: [
      { path: '', redirectTo: 'detail', pathMatch: 'full' },
      { path: 'detail', component: GuardDetailComponent },
        { path: 'survey', component: GuardSurveyComponent },
        { path: 'legalForm', component: LegalFormGuardianshipComponent },
    ],
  },
];