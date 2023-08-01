import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { SharedModule } from "../../shared";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { StudentAssignmentComponent } from './student-assignment.component';
import { StudentAssignmentFilterComponent } from './student-assignment-filter/student-assignment-filter.component';
import { StudentTeacherRemarksComponent } from './student-teacher-remarks/student-teacher-remarks.component';
import { StudentAssignmentAnswerComponent } from './student-assignment-answer/student-assignment-answer.component';
import { StudentAssignmentDetailsComponent } from './student-assignment-details/student-assignment-details.component';
import {StudentAssignmentRoutingModule} from "./student-assignment-routing.module";
import {StudentAssignmentCategoriesAccordionComponent} from "./student-assignment-categories-accordion/student-assignment-categories-accordion.component";


@NgModule({
  declarations: [StudentAssignmentComponent, StudentAssignmentFilterComponent, StudentTeacherRemarksComponent, StudentAssignmentAnswerComponent, StudentAssignmentDetailsComponent, StudentAssignmentCategoriesAccordionComponent],
  imports: [
    CommonModule,
    SharedModule,
    TabsModule.forRoot(),
    BsDatepickerModule.forRoot(),
    BsDropdownModule.forRoot(),
    ModalModule.forRoot(),
    StudentAssignmentRoutingModule
  ]
})
export class StudentAssignmentModule { }
