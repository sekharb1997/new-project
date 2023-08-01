import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { StudentWorkComponent } from "./student-work.component";
import {StudentCategoriesAccordionComponent} from "./student-categories-accordion/student-categories-accordion.component";
import {StudentWorkAssignmentDetailsComponent} from "./student-work-assignment-details/student-work-assignment-details.component";
import {StudentWorkAssignmentAnswerComponent} from "./student-work-assignment-answer/student-work-assignment-answer.component";
import {StudentWorkTeacherRemarksComponent} from "./student-work-teacher-remarks/student-work-teacher-remarks.component";
const routes: Routes = [
  {
      path: "",
      component: StudentWorkComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StudentWorkRoutingModule { }

export const StudentWorkRoutingComponents = [
  StudentCategoriesAccordionComponent, StudentWorkAssignmentAnswerComponent, StudentWorkTeacherRemarksComponent, StudentWorkAssignmentDetailsComponent, StudentWorkComponent
];

export const StudentWorkEntryComponents = [StudentWorkComponent];
