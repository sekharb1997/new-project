import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { SettingRoutingComponents, SettingEntryComponents, SettingRoutingModule } from "./setting-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { ChapterTopicsComponent } from './chapter-topics/chapter-topics.component';
import { AddEditChapterComponent } from './chapter-topics/add-edit-chapter/add-edit-chapter.component';
import { AddEditTopicComponent } from './chapter-topics/add-edit-topic/add-edit-topic.component';
import {BsDropdownModule} from "ngx-bootstrap/dropdown";

@NgModule({
    declarations: [...SettingRoutingComponents, ...SettingEntryComponents, ChapterTopicsComponent, AddEditChapterComponent, AddEditTopicComponent],
    imports: [
        SettingRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot(),
        BsDropdownModule,
    ],
    providers: [],
    entryComponents: [...SettingEntryComponents],
})
export class SettingModule {}
