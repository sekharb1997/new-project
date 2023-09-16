import { NgModule } from '@angular/core';
import { OnBoardingRoutingModule, OnBoardingRoutingComponents } from "./onboarding-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';

@NgModule({
  declarations: [OnBoardingRoutingComponents],
  imports: [
    OnBoardingRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    NgxDatatableModule
  ]
})
export class OnBoardingModule { }
