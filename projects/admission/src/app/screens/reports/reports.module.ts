import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { GradewiseEnquiryComponent } from './gradewise-enquiry/gradewise-enquiry.component';
import { EnquiryReportComponent } from './enquiry-report/enquiry-report.component';
import { NguCarouselModule } from '@ngu/carousel';

@NgModule({
  declarations: [
    ...ReportsComponents,
    GradewiseEnquiryComponent,
    EnquiryReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    BsDatepickerModule.forRoot(),
    NguCarouselModule
  ]
})
export class ReportsModule { }
