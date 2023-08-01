import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TeacherReportComponent } from './teacher-report/teacher-report.component';
import { ClassReportComponent } from './class-report/class-report.component';
import { AssignmentWiseReportComponent } from './assignment-wise-report/assignment-wise-report.component';
import {NguCarouselModule} from "@ngu/carousel";
import {LayoutModule} from "../../layout";

@NgModule({
  declarations: [
    ...ReportsComponents,
    TeacherReportComponent,
    ClassReportComponent,
    AssignmentWiseReportComponent
  ],
    imports: [
        CommonModule,
        SharedModule,
        ReportsRoutingModule,
        BsDatepickerModule.forRoot(),
        NguCarouselModule,
        LayoutModule,
    ]
})
export class ReportsModule { }

