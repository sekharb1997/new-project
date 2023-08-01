import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { StudentDashboardRoutingComponents, StudentDashboardRoutingModule, StudentDashboardEntryComponents } from './dashboard-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '@student-shared';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

@NgModule({
    declarations: [
        ...StudentDashboardRoutingComponents,
        ...StudentDashboardEntryComponents
    ],
    imports: [
        StudentDashboardRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        TooltipModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
    ],
    providers: [
    ],
    entryComponents: [
        StudentDashboardEntryComponents
    ]

})
export class StudentDashboardModule { }
