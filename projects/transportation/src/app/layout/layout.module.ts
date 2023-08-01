import { NgModule } from '@angular/core';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '../shared/shared.module';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { ReportSideBarComponent } from './report-sidebar';
import { StopwiseStudentFilterComponent } from './report-sidebar/stopwise-student-filter/stopwise-student-filter.component';
import { TripwiseStudentFilterComponent } from './report-sidebar/tripwise-student-filter/tripwise-student-filter.component';
import { StudentFeeDueFilterComponent } from './report-sidebar/student-fee-due/student-fee-due-filter.component';
import { TripwiseScheduleFilterComponent } from './report-sidebar/tripwise-schedule-filter/tripwise-schedule-filter.component';

const shared = [HeaderBarComponent, ReportSideBarComponent, TripwiseStudentFilterComponent, StopwiseStudentFilterComponent, StudentFeeDueFilterComponent, TripwiseScheduleFilterComponent, ];

@NgModule({
    declarations: [
        ...shared
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
