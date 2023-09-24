import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { OnBoardingDashboardRoutingComponents, OnBoardingDashboardRoutingModule } from './dashboard-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '@admission-shared';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { CommonModule } from '@angular/common';

@NgModule({
    declarations: [
        ...OnBoardingDashboardRoutingComponents
    ],
    imports: [
        SharedModule,
        OnBoardingDashboardRoutingModule,
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
    ],
    providers: [
    ],
    entryComponents: [
    ]

})
export class OnBoardingDashboardModule { }
