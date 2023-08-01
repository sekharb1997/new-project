import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {ReportComponent} from './report.component';

import { SharedModule } from '@attendance-shared';

import { ReportEntryComponents, ReportRoutingModule } from './report-routing.module';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { TreeviewModule } from 'ngx-treeview';

@NgModule({
  declarations: [ReportComponent ],
  imports: [
    CommonModule,
    SharedModule,
    TreeviewModule.forRoot(),
    ReportRoutingModule,
    BsDatepickerModule.forRoot()
  ],
  entryComponents: [...ReportEntryComponents],
})
export class ReportModule { }
