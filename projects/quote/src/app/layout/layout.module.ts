import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ReportSideBarComponent } from './report-sidebar';
import { SettingsSideBarComponent } from './setting-sidebar';
import { CommonModule } from '@angular/common';
import { CopyFromPreviousYearComponent } from './setting-sidebar/copy-from-previous-year/copy-from-previous-year.component';

const shared = [HeaderBarComponent, ReportSideBarComponent, SettingsSideBarComponent];

@NgModule({
    declarations: [
        ...shared,
        CopyFromPreviousYearComponent
    ],
    imports: [
        CommonModule,
        SharedModule,
        AccordionModule.forRoot(),
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
