import { NgModule } from '@angular/core';
import { SharedModule } from '@library-shared';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

@NgModule({
    declarations: [
        ...ReportsComponents,
    ],
    imports: [
        ReportsRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
    ],
    providers: [
    ],

})
export class ReportsModule { }
