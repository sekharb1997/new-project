import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { SharedModule } from "../shared/shared.module";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { SidebarModule } from "ng-sidebar";
import { FormsModule,ReactiveFormsModule } from "@angular/forms";
import { BrowserModule } from "@angular/platform-browser";
import { CommonModule } from "@angular/common";
import { BranchComponent } from "./branch/branch.component";

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        CommonModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        SidebarModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        DragDropModule,
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule {}
