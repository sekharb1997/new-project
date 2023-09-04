import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';
import { DepartmentWiseStatusFilterComponent } from './setting-sidebar/departmentwise-status-filter/departmentwise-status-filter.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { DueFilterComponent } from './report-sidebar/due-filter/due-filter.component';
import { TaskFilterComponent } from './report-sidebar/task-flter/task-filter.component';


const shared = [HeaderBarComponent, ReportSidebarComponent, SettingSideBarComponent, DepartmentWiseStatusFilterComponent, TaskFilterComponent];

@NgModule({
    declarations: [
        ...shared,
        DueFilterComponent,
        TaskFilterComponent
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
