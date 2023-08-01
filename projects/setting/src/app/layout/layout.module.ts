import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
const shared = [HeaderBarComponent];

@NgModule({
    declarations: [
        ...shared,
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
