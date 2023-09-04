import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportComponent } from './report.component';
import { AccordionModule } from "ngx-bootstrap/accordion";
import { NguCarouselModule } from "@ngu/carousel";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { AppComponent } from '../../app.component';
// import { BrowserModule } from '@angular/platform-browser';
import { LayoutModule } from '../../layout';
import { RouterModule,Routes } from '@angular/router';
// import { EmpSummeryComponent } from './emp-summery/emp-summery.component';



@NgModule({
  declarations: [ReportComponent],
  imports: [
    CommonModule,
    // RouterModule.forRoot(routes),
    LayoutModule,
    SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot(),
        NguCarouselModule
  ]
})
export class ReportModule { }
