import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import {
    SettingsSideBarComponent, AssessmentFilterComponent, RemarkFilterComponent, ResultFilterComponent,
    SubjectSetupFilterComponent, SubjectTeacherMappingFilterComponent, ReportCardSetupFilterComponent,
    GradeSetupFilterComponent, StudentEvaluationFilterComponent, StudentHouseMappingFilterComponent, StudentSubjectMappingFilterComponent, AssessmentCategoryFilterComponent
} from './setting-sidebar';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ReportSideBarComponent, TeacherOccupancyFilterComponent } from './report-sidebar';
import { CommonModule } from '@angular/common';
import { ProgressReportFilterComponent } from './report-sidebar/progress-report-filter/progress-report-filter.component';
import { StudentMarksFilterComponent } from './report-sidebar/student-marks-filter/student-marks-filter.component';

const shared = [
    HeaderBarComponent, SettingsSideBarComponent, ReportSideBarComponent,
    AssessmentFilterComponent, RemarkFilterComponent, ResultFilterComponent, AssessmentCategoryFilterComponent,
    SubjectSetupFilterComponent, SubjectTeacherMappingFilterComponent, ReportCardSetupFilterComponent,
    GradeSetupFilterComponent, StudentEvaluationFilterComponent, StudentHouseMappingFilterComponent,
    StudentSubjectMappingFilterComponent, TeacherOccupancyFilterComponent, ProgressReportFilterComponent,StudentMarksFilterComponent
];

@NgModule({
    declarations: [
        ...shared,
        StudentMarksFilterComponent,
    ],
    imports: [
        CommonModule,
        BsDatepickerModule.forRoot(),
        AccordionModule.forRoot(),
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
