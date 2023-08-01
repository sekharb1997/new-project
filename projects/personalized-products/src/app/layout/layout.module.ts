import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { SettingSideBarComponent } from './setting-sidebar/setting-sidebar.component';
import { ReportSidebarComponent } from './report-sidebar/report-sidebar.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ProductOrderReportFilterComponent } from './report-sidebar/product-order-report-filter/product-order-report-filter.component';
const shared = [HeaderBarComponent, SettingSideBarComponent, ReportSidebarComponent, ProductOrderReportFilterComponent];

@NgModule({
    declarations: [
        ...shared
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
