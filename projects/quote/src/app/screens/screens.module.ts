import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { SharedModule } from "../shared/shared.module";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsModalRef } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { SidebarModule } from "ng-sidebar";
import { TabsModule } from "ngx-bootstrap/tabs";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { MilestoneSetupComponent } from './milestone-setup/milestone-setup.component';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents, MilestoneSetupComponent],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        LayoutModule,
        FormsModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        SidebarModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        DragDropModule,
        ReactiveFormsModule,
        AccordionModule.forRoot(),
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [BsModalRef],
})
export class ScreensModule {}
