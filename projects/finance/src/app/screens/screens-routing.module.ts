import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { UnclearedFeePaymentComponent } from "./uncleared-fee-payment/uncleared-fee-payment.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },
            {
                path: "dashboard",
                loadChildren: () => import("./dashboard/dashboard.module").then(m => m.DashboardModule),
            },
            {
                path: "student",
                loadChildren: () => import("./student/student.module").then(m => m.StudentModule),
            },

            {
                path: "payroll",
                loadChildren: () => import("./payroll/payroll.module").then((m) => m.PayrollModule)
            },
            {
                path: "setting",
                loadChildren: () => import("./setting/setting.module").then((m) => m.SettingModule),
            },
            {
                path: "report",
                loadChildren: () => import("./report/report.module").then((m) => m.ReportModule),
            },
            {
                path: "generate",
                loadChildren: () => import("./generate/generate.module").then((m) => m.GenerateModule),
            },
            {
                path: "other-expense-income",
                loadChildren: () => import("./expense-income/other-expense-income.module").then((m) => m.OtherExpenseIncomeModule),
            },
            {
                path: "purchase-payment",
                loadChildren: () => import("./purchase-payment/purchase-payment.module").then((m) => m.PurchasePaymentModule),
            },
            {
                path: "uncleared-fee-payment",
                loadChildren: () => import("./uncleared-fee-payment/uncleared-fee-payment.module").then((m) => m.UnclearedFeePaymentModule),
            }
        ],
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent
];

export const ScreensEntryComponents = [];
