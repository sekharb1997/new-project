import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { ScreensComponents, ScreensEntryComponents, ScreensRoutingModule } from "./screens-routing.module";
import { LayoutModule } from "../layout";
import { SharedModule } from "../shared/shared.module";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { SidebarModule } from "ng-sidebar";
import { ProBoardComponent } from "../components/pro-board.component";
import { cardInfoComponent } from "../components/card-info/cardInfo.component";
import { ProListComponent } from "../components/pro-list/pro-list.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { SearchNamePipe } from "../shared/pipes/search.pipe";
import { CardViewComponent } from "../components/card-view/card-view.component";
import { ScrumSearchBoxComponent } from "../components/search-box/search-box.component";
import { AddEditTaskComponent } from "../components/add-task/add-edit-task.component";
import { ViewTaskInfoComponent } from "../components/view-task-info/view-task-info.component";
import { TagInputModule } from 'ngx-chips';
import { FinishSprintComponent } from "../components/finish-sprint/finish-sprint.component";
import { AngularEditorModule } from "@kolkov/angular-editor";
import { CalendarModule, DateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { CopyTaskComponent } from "../components/copy-task/copy-task.component";

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents, ProBoardComponent, cardInfoComponent, ProListComponent, CardViewComponent, SearchNamePipe, AddEditTaskComponent, ScrumSearchBoxComponent, ViewTaskInfoComponent, FinishSprintComponent, CopyTaskComponent],
    imports: [
        TagInputModule,
        LayoutModule,
        FormsModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        SidebarModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        DragDropModule,
        ReactiveFormsModule,
        AngularEditorModule
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule { }
