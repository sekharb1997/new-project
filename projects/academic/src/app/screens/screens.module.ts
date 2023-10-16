import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { SharedModule } from '@academic-shared';
import { StudentEvaluationComponent } from './student-evaluation/student-evaluation.component';
import { MarksEntryComponent } from './student-evaluation/marks-entry/marks-entry.component';
import { TeacherRemarksComponent } from './student-evaluation/teacher-remarks/teacher-remarks.component';
import { ResultEntryComponent } from './student-evaluation/result-entry/result-entry.component';
import { FilterBoxComponent } from './student-evaluation/marks-entry/filter-box/filter-box.component';
import { EvaluationFilterComponent } from './student-evaluation/evaluation-filter/evaluation-filter.component';
import { SidebarModule } from 'ng-sidebar';
import { ExaminationScheduleComponent } from './examination-setup/examination-schedule/examination-schedule.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CreateScheduleComponent } from './examination-setup/examination-schedule/create-schedule/create-schedule.component';
import { AddEditTestPopupComponent } from './examination-setup/examination-schedule/add-edit-test-popup/add-edit-test-popup.component';
import { AddEditExamPopupComponent } from './examination-setup/add-edit-exam-popup/add-edit-exam-popup.component';
import { StudentSubjectMappingComponent } from './student-subject-mapping/student-subject-mapping.component';
import { AddNewPeriodComponent } from './timetable/add-new-period/add-new-period.component';
import { AddEditPeriodComponent } from './timetable/add-edit-period/add-edit-period.component';
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { AddSkillComponent } from './assessment/add-skill/add-skill.component';
import { AssessmentCategoryComponent } from './assessment-category/assessment-category.component';
import { ChangeTemplateComponent } from "./report-card-setup/change-template/change-template.component";
import { NguCarouselModule } from "@ngu/carousel";
import { ReportCardMultipleClassroomComponent } from "./report-card-setup/report-card-multiple-classroom/report-card-multiple-classroom.component";
import { TreeviewModule } from "ngx-treeview";
import { CopyExamPopupComponent } from "./examination-setup/copy-exam-popup/copy-exam-popup.component";
import { CopyExamSchedulePopupComponent } from "./examination-setup/copy-exam-schedule-popup/copy-exam-schedule-popup.component";

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents, StudentEvaluationComponent, MarksEntryComponent, TeacherRemarksComponent, ResultEntryComponent, FilterBoxComponent, EvaluationFilterComponent, ExaminationScheduleComponent, CreateScheduleComponent, AddEditTestPopupComponent, AddEditExamPopupComponent, StudentSubjectMappingComponent, AddNewPeriodComponent, AddEditPeriodComponent, AddSkillComponent, AssessmentCategoryComponent, ChangeTemplateComponent, ReportCardMultipleClassroomComponent, CopyExamPopupComponent, CopyExamSchedulePopupComponent],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        SidebarModule.forRoot(),
        TooltipModule.forRoot(),
        NguCarouselModule,
        DragDropModule,
        TreeviewModule.forRoot(),
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule { }
