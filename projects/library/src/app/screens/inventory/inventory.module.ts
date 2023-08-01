import { NgModule } from '@angular/core';
import { SharedModule } from '@library-shared';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { InventoryRoutingComponents, InventoryEntryComponents, InventoryRoutingModule } from './inventory-routing.module';

@NgModule({
    declarations: [
        ...InventoryRoutingComponents,
        ...InventoryEntryComponents
    ],
    imports: [
        InventoryRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot()
    ],
    providers: [
    ],
    entryComponents: [
        ...InventoryEntryComponents
    ]

})
export class InventoryModule { }
