import { NgModule } from '@angular/core';
import { SharedModule } from '@library-shared';
import { MemberRoutingComponents, MemberRoutingModule, MemberEntryComponents } from './member-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
    declarations: [
        ...MemberRoutingComponents,
        ...MemberEntryComponents
    ],
    imports: [
        MemberRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot()
    ],
    providers: [
    ],
    entryComponents: [
        ...MemberEntryComponents
    ]

})
export class MemberModule { }
