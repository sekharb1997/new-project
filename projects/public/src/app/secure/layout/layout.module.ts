import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { SharedModule } from '../../shared';

const shared = [];

@NgModule({
    declarations: [
        ...shared,
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
        BsDatepickerModule.forRoot()
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
