import { NgModule } from "@angular/core";
import {
  ScreensComponents,
  ScreensRoutingModule,
  ScreensEntryComponents,
} from "./screens-routing.module";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { LayoutModule } from '../layout';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { SidebarModule } from 'ng-sidebar';
import { SharedModule } from "../shared";
import { TagInputModule } from "ngx-chips";
import { NgxMaskModule } from "ngx-mask";
import { CalendarModule, DateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";

@NgModule({
  declarations: [...ScreensComponents, ...ScreensEntryComponents ],
  imports: [
    LayoutModule,
    ScreensRoutingModule,
    SharedModule,
    SidebarModule.forRoot(),
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    BsDropdownModule.forRoot(),
    TagInputModule,
    NgxMaskModule.forRoot(),
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
  ],
  entryComponents: [ScreensEntryComponents],
  providers: [],
})
export class ScreensModule { }
