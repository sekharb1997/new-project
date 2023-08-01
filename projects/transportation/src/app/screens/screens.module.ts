import { NgModule } from '@angular/core';
import {
    ScreensComponents,
    ScreensRoutingModule,
    ScreensEntryComponents,
} from './screens-routing.module';
import { LayoutModule } from '../layout';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { SidebarModule } from 'ng-sidebar';
import { SharedModule } from '../shared';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { AccordionModule } from 'ngx-bootstrap/accordion';

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        SidebarModule.forRoot(),
        TabsModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
        AccordionModule.forRoot()
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule { }
