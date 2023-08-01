import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { SettingSidebarComponent } from './setting-sidebar/setting-sidebar.component';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { NotificationTypeWiseSetupFilterComponent } from './setting-sidebar/notification-type-wise-setup-filter/notification-type-wise-setup-filter.component';
import { NotificationReportFilterComponent } from './report-sidebar/notification-report-filter/notification-report-filter.component';
import { CommunicationSetupFilterComponent } from './setting-sidebar/communication-setup-filter/communication-setup-filter.component';
const shared = [
    HeaderBarComponent, SettingSidebarComponent, ReportSidebarComponent,
    NotificationTypeWiseSetupFilterComponent,
    NotificationReportFilterComponent,
    CommunicationSetupFilterComponent,
];

@NgModule({
    declarations: [
        ...shared,
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
        BsDatepickerModule.forRoot()
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
