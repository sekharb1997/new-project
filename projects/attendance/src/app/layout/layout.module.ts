import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { AttendanceFilterComponent, ReportSidebarComponent } from './report-sidebar';
import { BiometricPunchFilterComponent } from './report-sidebar/biometric-punch-filter/biometric-punch-filter.component';
import { SettingSidebarComponent } from './setting-sidebar';
import { BiometricUserMappingComponent } from './setting-sidebar/biometric-user-mapping/biometric-user-mapping.component';
import { BiometricConfigComponent } from './setting-sidebar/biometric-config/biometric-config.component';
import { BiometricUserMappingFilterComponent } from './setting-sidebar/biometric-user-mapping-filter/biometric-user-mapping-filter.component';
import { ProfileTypeWiseSetupFilterComponent } from './setting-sidebar/profile-type-wise-setup-filter/profile-type-wise-setup-filter.component';

const shared = [HeaderBarComponent, AttendanceFilterComponent, ReportSidebarComponent, SettingSidebarComponent];

@NgModule({
    declarations: [
        ...shared,
        BiometricPunchFilterComponent,
        BiometricUserMappingComponent,
        BiometricConfigComponent,
        BiometricUserMappingFilterComponent,
        ProfileTypeWiseSetupFilterComponent
    ],
    imports: [
        BsDatepickerModule.forRoot(),
        AccordionModule.forRoot(),
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
