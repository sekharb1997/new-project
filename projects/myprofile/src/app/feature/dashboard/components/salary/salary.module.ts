import { NgModule } from "@angular/core";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { CalendarModule, DateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { SharedModule } from '@hr-shared';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { SalaryDashboardRoutingModule, SalaryDashboardRoutingComponents, SalaryDashboardEntryComponents } from "./salary-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";

@NgModule({
    declarations: [...SalaryDashboardRoutingComponents, ...SalaryDashboardEntryComponents],
    imports: [
        SalaryDashboardRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [...SalaryDashboardEntryComponents],
})
export class SalaryDashboardModule { }
