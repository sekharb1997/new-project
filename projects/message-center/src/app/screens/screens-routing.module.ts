import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { TemplateComponent } from "./template/template.component";
import { NotificationComponent } from "./notification/notification.component";
import { DefaultTemplateComponent } from "./template/default-template/default-template.component";
import { RechargeComponent } from "./recharge/recharge.component";
import { SmsSetupComponent } from "./sms-setup/sms-setup.component";
import { SuccessComponent } from "./success/success.component";
import { FailureComponent } from "./failure/failure.component";
import {EmailSetupComponent} from "./email-setup/email-setup.component";
import { SubscriptionComponent } from "./communication-setup/communication-setup.component";
import { ProcessPaymentComponent } from "./process-payment/process-payment.component";
import { MobileProcessPaymentComponent } from "./mobile-process-payment/mobile-process-payment.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "message", pathMatch: "full" },
            {
                path: "message",
                loadChildren: () => import("./message/message.module").then(m => m.MessageModule),
            },
            { path: "templates", component: TemplateComponent },
            { path: "notification", component: NotificationComponent },
            { path: "recharge", component: RechargeComponent },
            { path: "recharge-success", component: SuccessComponent },
            { path: "recharge-failure", component: FailureComponent },
            { path: "sms-setup", component: SmsSetupComponent },
            { path: "email-setup", component: EmailSetupComponent },
            { path: "communication-setup", component: SubscriptionComponent },
            { path: "process-payment", component: ProcessPaymentComponent },
        ],
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent, TemplateComponent, NotificationComponent, DefaultTemplateComponent, RechargeComponent,
    SmsSetupComponent, EmailSetupComponent, SubscriptionComponent, ProcessPaymentComponent, MobileProcessPaymentComponent
];

export const ScreensEntryComponents = [];
