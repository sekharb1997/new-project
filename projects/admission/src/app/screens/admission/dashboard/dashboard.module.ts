import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AdmissionDashboardRoutingComponents, AdmissionDashboardRoutingModule, AdmissionDashboardEntryComponents } from './dashboard-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '@admission-shared';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';

@NgModule({
    declarations: [
        ...AdmissionDashboardRoutingComponents,
        ...AdmissionDashboardEntryComponents
    ],
    imports: [
        AdmissionDashboardRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot()
    ],
    providers: [
    ],
    entryComponents: [
        AdmissionDashboardEntryComponents
    ]

})
export class AdmissionDashboardModule { }
