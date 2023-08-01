import { NgModule } from '@angular/core';
import {
    ScreensComponents,
    ScreensRoutingModule,
    ScreensEntryComponents,
} from './screens-routing.module';
import { LayoutModule } from '../layout';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { SharedModule } from '@student-shared';
import { AddEditDocumentTemplateComponent } from './document-template-setup/add-edit-document-template/add-edit-document-template.component';

@NgModule({
    declarations: [...ScreensComponents, ...ScreensEntryComponents, AddEditDocumentTemplateComponent],
    imports: [
        LayoutModule,
        ScreensRoutingModule,
        SharedModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot()
    ],
    entryComponents: [ScreensEntryComponents],
    providers: [],
})
export class ScreensModule { }
