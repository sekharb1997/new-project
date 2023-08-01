import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { SharedModule } from '../shared';
import { SidebarModule } from 'ng-sidebar';
import { AccordionModule } from "ngx-bootstrap/accordion";
import { TooltipModule } from "ngx-bootstrap/tooltip";

@NgModule({
    declarations: [
        ...ScreensComponents,
        ...ScreensEntryComponents
    ],
    imports: [
        LayoutModule,
        SharedModule,
        ScreensRoutingModule,
        SidebarModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        AccordionModule.forRoot(),
        TooltipModule.forRoot(),
    ],
    entryComponents: [
        ...ScreensEntryComponents
    ],
    providers: [],
})
export class ScreensModule { }
