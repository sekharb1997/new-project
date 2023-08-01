import { NgModule } from '@angular/core';
import {
    ScreensComponents,
    ScreensRoutingModule,
    ScreensEntryComponents,
} from './screens-routing.module';
import { LayoutModule } from '../layout';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { SharedModule } from '../shared';
import {SidebarModule} from "ng-sidebar";
import {BsDropdownModule} from "ngx-bootstrap/dropdown";
import { AssignmentComponent } from './assignment/assignment.component';
import {SettingModule} from "./setting/setting.module";
import { StudentAssignmentModule } from './student-assignment/student-assignment.module';
@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents, AssignmentComponent],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        SidebarModule.forRoot(),
        BsDropdownModule.forRoot(),
        SettingModule,
        StudentAssignmentModule

    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule { }
