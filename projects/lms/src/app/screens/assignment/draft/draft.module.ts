import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { DraftRoutingComponents, DraftRoutingModule, DraftEntryComponents } from './draft-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '../../../shared/shared.module';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from "ngx-bootstrap/dropdown";


@NgModule({
    declarations: [
        ...DraftRoutingComponents,
        ...DraftEntryComponents
    ],
    imports: [
        DraftRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        TooltipModule.forRoot(),
        BsDatepickerModule.forRoot(),
        BsDropdownModule.forRoot(),
        ModalModule.forRoot(),
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
    ],
    providers: [
    ],
    entryComponents: [
      DraftEntryComponents
    ]

})
export class DraftModule { }

