import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';


const shared = [HeaderBarComponent, ReportSidebarComponent, SettingSideBarComponent];

@NgModule({
    declarations: [
        ...shared
    ],
    imports: [
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
