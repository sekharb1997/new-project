import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { GradewiseEnquiryComponent } from './gradewise-enquiry/gradewise-enquiry.component';

@NgModule({
  declarations: [
    ...ReportsComponents,
    GradewiseEnquiryComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    BsDatepickerModule.forRoot(),
  ]
})
export class ReportsModule { }
