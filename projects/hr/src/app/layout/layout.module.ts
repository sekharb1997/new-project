import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import {
    BirthdayReportFilterComponent, ContactReportFilterComponent, EmployeeReportFilterComponent,
    MissingInformationReportFilterComponent, ReportSideBarComponent
} from './report-sidebar';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { SettingSideBarComponent } from './setting-sidebar';

const shared = [HeaderBarComponent, ReportSideBarComponent, SettingSideBarComponent, BirthdayReportFilterComponent,
    ContactReportFilterComponent, EmployeeReportFilterComponent, MissingInformationReportFilterComponent];

@NgModule({
    declarations: [
        ...shared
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
