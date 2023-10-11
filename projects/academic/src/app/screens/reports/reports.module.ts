import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ProgressreportsComponent } from './progressreports/progressreports.component';
import { ProgressPreviewComponent } from './components/progress-preview/progress-preview.component';
import { StudentsMarksSummaryComponent } from './students-marks-summary/students-marks-summary.component';

@NgModule({
  declarations: [
    ...ReportsComponents,
    ProgressreportsComponent,
    ProgressPreviewComponent,
    StudentsMarksSummaryComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    BsDatepickerModule.forRoot(),
  ]
})
export class ReportsModule { }
