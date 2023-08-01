import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";

const shared = [
    HeaderBarComponent
];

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
