import { NgModule } from '@angular/core';
import { OnBoardingRoutingModule, OnBoardingRoutingComponents } from "./onboarding-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { CommonModule } from '@angular/common';

@NgModule({
  declarations: [OnBoardingRoutingComponents],
  imports: [
    OnBoardingRoutingModule,
    CommonModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    NgxDatatableModule
  ]
})
export class OnBoardingModule { }
