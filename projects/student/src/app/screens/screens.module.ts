import { NgModule } from "@angular/core";
import {
  ScreensComponents,
  ScreensRoutingModule,
  ScreensEntryComponents,
} from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { SharedModule } from '@student-shared';
import { SidebarModule } from 'ng-sidebar';
import { BsDropdownModule } from "ngx-bootstrap/dropdown";

@NgModule({
  declarations: [...ScreensComponents, ...ScreensEntryComponents],
  imports: [
    LayoutModule,
    ScreensRoutingModule,
    SharedModule,
    SidebarModule.forRoot(),
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
  ],
  entryComponents: [ScreensEntryComponents],
  providers: [],
})
export class ScreensModule { }
