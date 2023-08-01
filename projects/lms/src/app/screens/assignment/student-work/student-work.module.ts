import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { StudentWorkRoutingComponents, StudentWorkRoutingModule, StudentWorkEntryComponents } from './student-work-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '../../../shared/shared.module';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { StudentCategoriesAccordionComponent } from './student-categories-accordion/student-categories-accordion.component';
import { StudentWorkAssignmentDetailsComponent } from './student-work-assignment-details/student-work-assignment-details.component';
import { StudentWorkAssignmentAnswerComponent } from './student-work-assignment-answer/student-work-assignment-answer.component';
import { StudentWorkTeacherRemarksComponent } from './student-work-teacher-remarks/student-work-teacher-remarks.component';
import {AccordionModule} from 'ngx-bootstrap/accordion';
import { StudentWorkMainComponent } from './student-work-main/student-work-main.component';


@NgModule({
    declarations: [
        ...StudentWorkRoutingComponents,
        ...StudentWorkEntryComponents,
        StudentCategoriesAccordionComponent,
        StudentWorkAssignmentDetailsComponent,
        StudentWorkAssignmentAnswerComponent,
        StudentWorkTeacherRemarksComponent,
        StudentWorkMainComponent
    ],
    imports: [
        StudentWorkRoutingModule,
        SharedModule,
        AccordionModule,
        TabsModule.forRoot(),
        TooltipModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
    ],
    providers: [
    ],
    entryComponents: [
      StudentWorkEntryComponents
    ]

})
export class StudentWorkModule { }

