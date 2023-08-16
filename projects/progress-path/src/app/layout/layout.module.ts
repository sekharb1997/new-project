import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';
import { DepartmentWiseStatusFilterComponent } from './setting-sidebar/departmentwise-status-filter/departmentwise-status-filter.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';


const shared = [HeaderBarComponent, ReportSidebarComponent, SettingSideBarComponent, DepartmentWiseStatusFilterComponent];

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
