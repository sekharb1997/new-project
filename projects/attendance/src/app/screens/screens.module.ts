import { NgModule } from "@angular/core";
import {
  ScreensComponents,
  ScreensRoutingModule,
  ScreensEntryComponents,
} from "./screens-routing.module";
import { ModalModule } from "ngx-bootstrap/modal";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { SharedModule } from '@attendance-shared';
import { LayoutModule } from '../layout';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { EmployeeMappingComponent } from './dashboard/employee-mapping/employee-mapping.component';
import { StudentMappingComponent } from './dashboard/student-mapping/student-mapping.component';
import { TeacherPopupComponent } from './dashboard/employee-mapping/teacher-popup/teacher-popup.component';
import { StudentPopupComponent } from './dashboard/student-mapping/student-popup/student-popup.component';
import { AddEditShiftComponent } from './dashboard/add-edit-shift/add-edit-shift.component';
import { ListComponent } from './list/list.component';
import { ShiftDetailComponent } from './dashboard/shift-detail/shift-detail.component';
import { BiometricComponent } from './biometric/biometric.component';
import { AddEditDevicePopupComponent } from './biometric/add-edit-device-popup/add-edit-device-popup.component';
import { ShiftMappingComponent } from './biometric/shift-mapping/shift-mapping.component';
import { ShiftMappingPopupComponent } from './biometric/shift-mapping/shift-mapping-popup/shift-mapping-popup.component';
import { SidebarModule } from 'ng-sidebar';
import { NgxMaskModule } from 'ngx-mask';

@NgModule({
  declarations: [...ScreensComponents, ...ScreensEntryComponents, BiometricComponent, AddEditDevicePopupComponent, ShiftMappingComponent, ShiftMappingPopupComponent],
  imports: [
    LayoutModule,
    ScreensRoutingModule,
    SharedModule,
    SidebarModule.forRoot(),
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    BsDropdownModule.forRoot(),
    NgxMaskModule.forRoot(),
  ],
  entryComponents: [ScreensEntryComponents],
  providers: [],
})
export class ScreensModule { }
