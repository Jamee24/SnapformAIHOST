import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { matterRoutes } from './lib.routes';
import { MatterListingComponent } from './matter-listing/matter-listing.component';
import { environment } from '../../../../src/app/environments/environment';
import {
    AssetListingComponent,
    FilterDropdownComponent,
    FilterPipe,
    TabMenuComponent,
    UserCardComponent,
} from '@kingprobate/modules/shared/ui';
import { MatterComponent } from './matter/matter.component';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AddMatterComponent } from '@kingprobate/modules/add-matter';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatterDetailComponent } from './matter-detail/matter-detail.component';
import { ManageMatterComponent } from './manage-matter/manage-matter.component';
import { ConfirmPopUpComponent } from './confirm-popup/confirm-popup.component';
import { MatterFilterComponent } from './matter-filter/matter-filter.component';
import { ApolloModule, APOLLO_OPTIONS } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache } from '@apollo/client';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { PhoneNumberPipe } from './pipe/phonenumber.pipe';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { LegalFormComponent } from './legal-form/legal-form.component';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NgxPrintModule } from 'ngx-print';
import { FormatterPipe } from './pipe/formatter.pipe';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { TimeDifferencePipe } from './pipe/time-difference.pipe';
import { MatPaginatorModule } from '@angular/material/paginator';
import { OtganizationTreeComponent } from './organization-tree/organization-tree.component';
import { ExhibitComponent } from './exhibit/exhibit.component';

import { DialogComponent } from '@kingprobate/dialog';
import { PdfPreviewDialogComponent } from '@kingprobate/pdf-preview-dialog';
import { TruncatePipe } from './pipe/truncate.pipe';
import { LegalFormFilterComponent } from './legal-form-filter/legal-form-filter.component';
import { SubHeaderComponent } from './sub-header/sub-header.component';
import { RemoveIfFeatureOffDirective } from './services/remove-if-feature-off';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationBannerComponent } from '../../../../src/app/shared/components/notification-banner/notification-banner.component';
import { ESignModalComponent } from 'src/app/shared/components/e-sign-modal/e-sign-modal.component';
import { SignWellPageComponent } from '../../../../src/app/shared/components/signwell/signwell-page.component';
import { ESignHistorySidebarComponent } from '../../../../src/app/shared/components/esign-history-sidebar/esign-history-sidebar.component';

const ImportStandAloneComponents = [
    TabMenuComponent,
    // AvtarComponent,
    UserCardComponent,
];

const ImportModules = [DialogComponent, PdfPreviewDialogComponent, ESignModalComponent, SignWellPageComponent, ESignHistorySidebarComponent];

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(matterRoutes),
        IconsComponent,
        AddMatterComponent,
        MatDialogModule,
        FormsModule,
        ImportStandAloneComponents,
        ApolloModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatIconModule,
        MatButtonModule,
        MatMenuModule,
        MatCheckboxModule,
        NgxPrintModule,
        NgxDocViewerModule,
        MatPaginatorModule,
        OtganizationTreeComponent,
        FilterPipe,
        SubHeaderComponent,
        FilterDropdownComponent,
        ImportModules,
        MatTooltipModule,
        AssetListingComponent,
        NotificationBannerComponent
    ],
    declarations: [
        MatterListingComponent,
        MatterComponent,
        MatterDetailComponent,
        ManageMatterComponent,
        MatterFilterComponent,
        ConfirmPopUpComponent,
        PhoneNumberPipe,
        LegalFormComponent,
        FormatterPipe,
        TimeDifferencePipe,
        ExhibitComponent,
        TruncatePipe,
        LegalFormFilterComponent,
        RemoveIfFeatureOffDirective
    ],
    exports: [MatterListingComponent, MatterDetailComponent],

    providers: [
        DatePipe,
        CurrencyPipe,
        {
            provide: APOLLO_OPTIONS,
            useFactory: (httpLink: HttpLink) => {
                return {
                    cache: new InMemoryCache(),
                    link: httpLink.create({
                        uri: environment.apiGateWayUrl,
                    }),
                };
            },
            deps: [HttpLink],
        },
    ],
})
export class MatterModule { }
