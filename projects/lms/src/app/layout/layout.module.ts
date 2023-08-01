import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import {SettingSideBarComponent} from "./setting-sidebar";
import { ChapterTopicSetupFilterComponent } from './setting-sidebar/chapter-topic-setup-filter/chapter-topic-setup-filter.component';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { AssignmentWiseFilterComponent } from '../screens/reports/assignment-wise-filter/assignment-wise-filter.component';
import {AssignmentTeacherFilterComponent} from "../screens/reports/assignment-teacher-filter/assignment-teacher-filter.component";
import {AssignmentClassFilterComponent} from "../screens/reports/assignment-class-filter/assignment-class-filter.component";


const shared = [
    HeaderBarComponent, SettingSideBarComponent, ReportSidebarComponent
];

@NgModule({
    declarations: [
        ...shared,
        ChapterTopicSetupFilterComponent,
        AssignmentWiseFilterComponent,
        AssignmentTeacherFilterComponent,
        AssignmentClassFilterComponent
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
        BsDatepickerModule.forRoot()
    ],
    exports: [
        ...shared,
        AssignmentTeacherFilterComponent,
        AssignmentClassFilterComponent
    ]
})
export class LayoutModule { }
