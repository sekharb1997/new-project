import { NgModule } from '@angular/core';
import { SharedModule } from '@library-shared';
import { ScreensComponents, ScreensRoutingModule, ScreensEntryComponents } from './screens-routing.module';
import { LayoutModule } from '../layout';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

@NgModule({
    declarations: [
        ...ScreensComponents,
        ...ScreensEntryComponents
    ],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot()
    ],
    entryComponents: [
        ScreensEntryComponents
    ],
    providers: [
    ]
})
export class ScreensModule { }
