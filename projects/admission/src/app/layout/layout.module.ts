import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';

import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { AssigneeFilterComponent } from './report-sidebar/assignee-filter/assignee-filter.component';
import { DateRangeComponent } from './report-sidebar/date-range/date-range.component';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';
import { GradewiseFilterComponent } from './report-sidebar/gradewise-filter/gradewise-filter.component';
import { EnquiryFilterComponent } from './report-sidebar/enquiry-filter/enquiry-filter.component';

const shared = [HeaderBarComponent, ReportSidebarComponent, SettingSideBarComponent];

@NgModule({
    declarations: [
        ...shared,
        AssigneeFilterComponent,
        DateRangeComponent,
        GradewiseFilterComponent,
        EnquiryFilterComponent
    ],
    imports: [
        BsDatepickerModule.forRoot(),
        AccordionModule.forRoot(),
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
