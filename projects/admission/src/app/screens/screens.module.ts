import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { SharedModule } from '@academic-shared';
import { SidebarModule } from 'ng-sidebar';

@NgModule({
    declarations: [
        ...ScreensComponents,
        ...ScreensEntryComponents,
    ],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        SidebarModule.forRoot(),
    ],
    entryComponents: [
        ScreensEntryComponents
    ],
    providers: [],
})
export class ScreensModule { }
