import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    MessageRoutingModule,
    MessageRoutingComponents,
} from "./message-routing.module";
import { SharedModule } from '@message-center-shared';
import { TagInputModule } from 'ngx-chips';
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { AngularEditorModule } from '@kolkov/angular-editor';
import { ShowDetailsComponent } from './show-details/show-details.component';
import { AbsentNotificationComponent } from "./absent-notification/absent-notification.component";
import { LateEntryNotificationComponent } from "./late-entry-notification/late-entry-notification.component";
import { SingleHolidayNotificationComponent } from "./single-holiday-notification/single-holiday-notification.component";
import { MultipleHolidayNotificationComponent } from "./multiple-holiday-notification/multiple-holiday-notification.component";
import { FeeReminderNotificationComponent } from "./fee-reminder-notification/fee-reminder-notification.component";
import { FeeOverDueNotificationComponent } from "./fee-overdue-notification/fee-overdue-notification.component";
import { MarksReportNotificationComponent } from "./marks-report-notification/marks-report-notification.component";
import { GeneralNotificationComponent } from "./general-notification/general-notification.component";
import { FollowupEnquiryNotificationComponent } from "./followup-enquiry-notification/followup-enquiry-notification.component";

@NgModule({
    declarations: [
        ...MessageRoutingComponents,
        ShowDetailsComponent,
        AbsentNotificationComponent,
        LateEntryNotificationComponent,
        SingleHolidayNotificationComponent,
        MultipleHolidayNotificationComponent,
        FeeReminderNotificationComponent,
        FeeOverDueNotificationComponent,
        MarksReportNotificationComponent,
        GeneralNotificationComponent,
        FollowupEnquiryNotificationComponent
    ],
    imports: [
        MessageRoutingModule,
        SharedModule,
        TagInputModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        AngularEditorModule,
    ],
    providers: [],

})
export class MessageModule { }
