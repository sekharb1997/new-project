import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { GenerateRoutingComponents, GenerateRoutingModule, GenerateEntryComponents } from "./generate-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";

@NgModule({
    declarations: [...GenerateRoutingComponents, ...GenerateEntryComponents],
    imports: [
        GenerateRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot(),
    ],
    providers: [],
    entryComponents: [...GenerateEntryComponents],
})
export class GenerateModule {}
