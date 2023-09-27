import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';
import { DepartmentWiseStatusFilterComponent } from './setting-sidebar/departmentwise-status-filter/departmentwise-status-filter.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { DueFilterComponent } from './report-sidebar/due-filter/due-filter.component';
import { TaskFilterComponent } from './report-sidebar/task-flter/task-filter.component';
import { CompletedSprintFilterComponent } from './report-sidebar/completed-sprint-filter/completed-sprint-filter.component';
import { OverdueFilterComponent } from './report-sidebar/overdue-filter/overdue-filter.component';
import { AllocationReportFilterComponent } from './report-sidebar/allocation-report-filter/allocation-report-filter.component';


const shared = [HeaderBarComponent, ReportSidebarComponent, SettingSideBarComponent, DepartmentWiseStatusFilterComponent, TaskFilterComponent,CompletedSprintFilterComponent, AllocationReportFilterComponent];

@NgModule({
    declarations: [
        ...shared,
        DueFilterComponent,
        TaskFilterComponent,
        CompletedSprintFilterComponent,
        OverdueFilterComponent,
        AllocationReportFilterComponent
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
