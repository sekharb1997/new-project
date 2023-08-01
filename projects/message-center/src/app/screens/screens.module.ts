import { NgModule } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { SharedModule } from '@message-center-shared';
import { SidebarModule } from 'ng-sidebar';
import { AccordionModule } from "ngx-bootstrap/accordion";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { SuccessComponent } from './success/success.component';
import { FailureComponent } from './failure/failure.component';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { AddEditTemplateComponent } from './template/add-edit-template/add-edit-template.component';
import { NguCarouselModule } from '@ngu/carousel';
import { TagInputModule } from 'ngx-chips';

@NgModule({
    declarations: [
        ...ScreensComponents,
        ...ScreensEntryComponents,
        SuccessComponent,
        FailureComponent,
        AddEditTemplateComponent,
    ],
    imports: [
        TagInputModule,
        LayoutModule,
        SharedModule,
        ScreensRoutingModule,
        SidebarModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        AccordionModule.forRoot(),
        TooltipModule.forRoot(),
        AngularEditorModule,
        NguCarouselModule
    ],
    entryComponents: [
        ...ScreensEntryComponents
    ],
    providers: [],
})
export class ScreensModule { }
