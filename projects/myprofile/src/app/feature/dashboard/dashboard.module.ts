import { NgModule } from "@angular/core";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { EmployeeDashboardEntryComponents, EmployeeDashboardRoutingComponents, EmployeeDashboardRoutingModule } from "./dashboard-routing.module";
import { TabsModule } from "ngx-bootstrap/tabs";
import { CalendarModule, DateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { SharedModule } from '../../shared/shared.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

@NgModule({
    declarations: [
        ...EmployeeDashboardRoutingComponents,
        ...EmployeeDashboardEntryComponents
    ],
    imports: [
        EmployeeDashboardRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
    ],
    providers: [],
    entryComponents: [],
})
export class EmployeeDashboardModule { }
