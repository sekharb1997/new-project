import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NguCarouselModule } from '@ngu/carousel';

@NgModule({
  declarations: [
    ...ReportsComponents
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
