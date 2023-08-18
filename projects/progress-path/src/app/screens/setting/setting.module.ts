import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { SettingRoutingComponents, SettingRoutingModule, SettingEntryComponents } from "./setting-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { NguCarouselModule } from "@ngu/carousel";

@NgModule({
    declarations: [...SettingRoutingComponents, ...SettingEntryComponents],
    imports: [
        SettingRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot(),
        NguCarouselModule
    ],
    providers: [],
    entryComponents: [...SettingEntryComponents],
})
export class SettingModule {}
