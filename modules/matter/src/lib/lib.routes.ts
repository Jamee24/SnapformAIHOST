import { Route } from '@angular/router';
import { MatterComponent } from './matter/matter.component';
import { MatterDetailComponent } from './matter-detail/matter-detail.component';
import { ManageMatterComponent } from './manage-matter/manage-matter.component';
import { SurveyComponent } from './survey/survey.component';
import { LegalFormComponent } from './legal-form/legal-form.component';
import { FamilyTreeComponent } from './family-tree/family-tree.component';
import { FamilyTree2Component } from './family-tree-2/family-tree-2.component';
import { ExhibitComponent } from './exhibit/exhibit.component';
import { AdminComponent2 } from './admin/admin.component';
import { AssetTransferringComponent } from './asset-transferring/asset-transferring.component';
import { MatterDetailContainerComponent } from './matter-detail-container/matter-detail-container.component';
import { AdminRouteGuard } from '../../../../src/guards/admin-route.guard';
import { SignWellPageComponent } from './../../../../src/app/shared/components/signwell/signwell-page.component';
import { BoldSignPageComponent } from './../../../../src/app/shared/components/boldsign/boldsign-page.component';
import { LaunchpadComponent } from './launchpad/launchpad.component';

export const matterRoutes: Route[] = [
  { path: '', component: LaunchpadComponent },
  { path: 'probate', component: MatterComponent },
  { path: 'admin2', component: AdminComponent2 },
  { path: 'admin', component: AdminComponent2, canActivate: [AdminRouteGuard] },
  { path: 'signwell', component: SignWellPageComponent },
  { path: 'boldsign', component: BoldSignPageComponent },
  {
    path: ':id', 
    component: ManageMatterComponent, 
    children: [
      { path: '', redirectTo: 'detail', pathMatch: 'full' },
      { path: 'detail', component: MatterDetailComponent },
      { path: 'survey', component: SurveyComponent },
      { path: 'legal-form', component: LegalFormComponent },
      { path: 'asset-transferring', component: AssetTransferringComponent },
      { path: 'family-tree', component: FamilyTreeComponent },
      { path: 'family-tree-2', component: FamilyTree2Component },
      { path: 'exhibit', component: ExhibitComponent },
    ]
  },
  {
    path: ':id/v2', 
    component: MatterDetailContainerComponent, 
    children: [
      { path: '', redirectTo: 'detail', pathMatch: 'full' },
      { path: 'detail', component: MatterDetailComponent },
      { path: 'survey', component: SurveyComponent },
      { path: 'legal-form', component: LegalFormComponent },
      { path: 'asset-transferring', component: AssetTransferringComponent },
      { path: 'family-tree', component: FamilyTreeComponent },
      { path: 'family-tree-2', component: FamilyTree2Component },
      { path: 'exhibit', component: ExhibitComponent },
    ]
  }
];
