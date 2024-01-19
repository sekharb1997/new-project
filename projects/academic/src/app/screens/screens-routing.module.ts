import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { AssessmentComponent } from "./assessment/assessment.component";
import { RemarksComponent } from "./remarks/remarks.component";
import { AddEditSubjectSetupComponent } from "./subject-setup/add-edit-popup/add-edit-popup.component";
import { SubjectTeacherAddEditPopupComponent } from "./subject-teacher-mapping/add-edit-popup/add-edit-popup.component";
import { ResultComponent } from "./result/result.component";
import { StudentEvaluationComponent } from './student-evaluation/student-evaluation.component';
import { SubjectTeacherMappingListComponent } from './subject-teacher-mapping/list/list.component';
import { SubjectSetupListComponent } from './subject-setup/list/list.component';
import { GradeSetupComponent } from './grade-setup/list/list.component';
import { AddEditGradeSetupComponent } from './grade-setup/add-edit/add-edit.component';
import { ReportCardSetupComponent } from './report-card-setup/list/list.component';
import { AddEditReportCardSetupComponent } from './report-card-setup/add-edit/add-edit.component';
import { ExaminationSetupComponent } from './examination-setup/examination-setup.component';
import { StudentHouseMapping } from './student-house-mapping/student-house-mapping.component';
import { StudentPromoteDemoteComponent } from './student-promote-demote/student-promote-demote.component';
import { StudentSubjectMappingComponent } from "./student-subject-mapping/student-subject-mapping.component";
import { StudentSubjectPopupComponent } from "./student-subject-mapping/student-subject-popup/student-subject-popup.component";
import { TimetableComponent } from "./timetable/timetable.component";
import { AssessmentCategoryComponent } from "./assessment-category/assessment-category.component";
import { EditExaminationPopupComponent } from "./examination-setup/examination-schedule/edit-examination-popup/edit-examination-popup.component";
import { AcademicYearSetupListComponent } from "./academic-year-setup/list/list.component";
import { AddEditAcademicYearSetupComponent } from "./academic-year-setup/academic-year-add-edit-popup/academic-year-add-edit-popup.component";
import { AddEditChangeCurrentYearComponent } from "./academic-year-setup/change-current-year-popup/change-current-year-add-edit-popup.component";
import { SubjectQuickSetupComponent } from "./subject-setup/quick-setup/quick-setup-popup.component";
import { CopyGradeSetupComponent } from "./grade-setup/copy-grade/copy-grade.component";
import { ClasswiseSubjectQuickSetupComponent } from "./subject-teacher-mapping/quick-setup/quick-setup-popup.component";
import { CopySubjectSetupComponent } from "./subject-teacher-mapping/copy-subject-setup/copy-subject-setup.component";
import { DigitalDiaryComponent } from "./digital-diary/digital-diary.component";
import { AddEditDigitalDiaryComponent } from "./digital-diary/add-edit-digital-diary/add-edit-digital-diary.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "student-evaluation", pathMatch: "full" },
            { path: "assessment", component: AssessmentComponent },
            { path: "assessment-category", component: AssessmentCategoryComponent },
            { path: "remark", component: RemarksComponent },
            { path: "result", component: ResultComponent },
            { path: "subject-setup", component: SubjectSetupListComponent },
            { path: "academic-year-setup", component: AcademicYearSetupListComponent },
            { path: "subject-teacher-mapping", component: SubjectTeacherMappingListComponent },
            { path: "student-evaluation", component: StudentEvaluationComponent },
            { path: "grade-setup", component: GradeSetupComponent },
            { path: "report-card-setup", component: ReportCardSetupComponent },
            { path: "examination-setup", component: ExaminationSetupComponent },
            { path: "student-house-mapping", component: StudentHouseMapping },
            { path: "student-promote-demote", component: StudentPromoteDemoteComponent },
            { path: "student-subject-mapping", component: StudentSubjectMappingComponent },
            { path: "timetable", component: TimetableComponent },
            { path: "digital-diary", component: DigitalDiaryComponent },
            {
                path: "reports",
                loadChildren: () => import("./reports/reports.module").then(m => m.ReportsModule),
            },
            {
                path: "hall-ticket",
                loadChildren: () => import("./hall-ticket/hall-ticket.module").then(m => m.HallTicketModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent, SubjectSetupListComponent, SubjectTeacherMappingListComponent, AcademicYearSetupListComponent,
    AssessmentComponent, RemarksComponent, ResultComponent, GradeSetupComponent, ReportCardSetupComponent,
    ExaminationSetupComponent, StudentHouseMapping, StudentPromoteDemoteComponent, StudentSubjectPopupComponent, TimetableComponent, EditExaminationPopupComponent,
    DigitalDiaryComponent,AddEditDigitalDiaryComponent
    ];

export const ScreensEntryComponents = [AddEditSubjectSetupComponent, SubjectTeacherAddEditPopupComponent, AddEditGradeSetupComponent, AddEditReportCardSetupComponent, EditExaminationPopupComponent, AddEditAcademicYearSetupComponent,AddEditChangeCurrentYearComponent,SubjectQuickSetupComponent, CopyGradeSetupComponent, ClasswiseSubjectQuickSetupComponent, CopySubjectSetupComponent];
