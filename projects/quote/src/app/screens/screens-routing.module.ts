import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { PublisherPreferenceComponent } from "./publisher-preferences/publisher-preferences.component";
import { NoteBookPreferenceComponent } from "./notebook-preferences/notebook-preferences.component";
import { StationeryPreferenceComponent } from "./stationery-preferences/stationery-preferences.component";
import { QuatationPageComponent } from "./quotation-page/quotation-page.component";
import { AddMorePreferences } from "./add-more/add-more.component";
import { AddItemSidebar } from "./add-item-sidebar/add-item-sidebar.component";
import { AddMoreSubjectsComponent } from "./add-more/add-more-subjects/add-more-subjects.component";
import { AddMoreNoteBookBrandsComponent } from "./add-more/add-more-notebook-brands/add-more-notebook-brands.component";
import { AddMoreStationeryBrandsComponent } from "./add-more/add-more-stationery-brands/add-more-stationery-brands.component";
import { CopyTextbookQuotation } from "./copy-text-book-quotations/copy-text-book-quotations.component";
import { CopyNotebookQuotation } from "./copy-notebook-quotations/copy-notebook-quotations.component";
import { CopyStationeryQuotation } from "./copy-stationery-quotations/copy-stationery-quotations.component";
import { QuotationGuard } from "../core/guard/quote-guard.service";
import { OrderManagementComponent } from "./order-management/order-management.component";
import { CourseStrengthComponent } from "./course-strength/course-strength.component";
import { PendingOrdersComponent } from "./order-management/pending-orders/pending-orders.component";
import { ProcessedOrdersComponent } from "./order-management/processed-orders/processed-orders.component";
import { GradewiseAcademicKitReport } from "./grade-academic-kit-report/grade-wise-academic-kit-page.component";
import { UpdateStrengthComponent } from "./course-strength/update-strength/update-strength.component";
import { RestrictionCodeComponent } from "./restriction-code/restriction-code.component";
import { AddRestrictionCode } from "./restriction-code/add-restriction-code/add-restriction-code";
import { SystemAdminGradewiseAcademicKitReport } from "./system-admin-grade-academic-kit-report/grade-wise-academic-kit-page.component";
import { OrderSummaryReport } from "./order-summary-report/order-summary-report.component";
import { DetailedOrderReport } from "./detailed-order-report/detailed-order-report.component";
import { DashboardComponent } from "projects/quote/src/app/screens/dashboard/dashboard.component";
import { AddEditSchoolStatus } from "./school-status/add-edit-school-status";
import { GradeSKUSetupComponent } from "./grade-sku-setup/grade-sku-setup.component";
import { AddEditGradeSetupComponent } from "./grade-sku-setup/add-grade-sku-setup/add-grade-sku-setup";
import { SystemAdminOrderSummaryReport } from "./sa-order-summary-report/sa-order-summary-report.component";
import { SystemAdminCustomerSummaryReport } from "./sa-customer-summary-report/sa-customer-summary-report.component";
import { SystemAdminCustomerDetailedReport } from "./sa-customer-detailed-report/sa-customer-detailed-report.component";
import { MilestoneSetupComponent } from "./milestone-setup/milestone-setup.component";
import { OnBoardingComponent } from "./onboarding/onboarding.component";
import { AddEditOnBoardingComponent } from "./onboarding/add-edit/add-edit.component";
import { PublisherWorkListComponent } from "./publisher-worklist/publisherworklist.component";
import { TextbookworkListComponent } from "./textbook-worklist/textbookworklist.component";
import { ApprovePublisherComponent } from "./publisher-worklist/approve-publisher/approve-publisher.component";
import { ApproveTextbookComponent } from "./textbook-worklist/approve-textbook/approve-textbook.component";
import { AcademicYearSetupListComponent } from "./academic-year-setup/list/list.component";
import { AddEditAcademicYearSetupComponent } from "./academic-year-setup/academic-year-add-edit-popup/academic-year-add-edit-popup.component";
import { AddEditChangeCurrentYearComponent } from "./academic-year-setup/change-current-year-popup/change-current-year-add-edit-popup.component";
import { AddTextbookComponent } from "./add-item-sidebar/add-textbook/add-textbook.component";
import { AddPublisherComponent } from "./add-item-sidebar/add-publisher/add-publisher.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: '', redirectTo: 'publisher-preferences', pathMatch: 'full', },
            {
                path: "onboarding",
                loadChildren: () => import("./onboarding/onboarding.module").then(m => m.OnBoardingModule),
            },
            { path: "publisherwork/list", component: PublisherWorkListComponent},
            { path: "textbookwork/list", component: TextbookworkListComponent},
            // { path: "onboarding", component: OnBoardingComponent },
            { path: "publisher-preferences", component: PublisherPreferenceComponent ,canActivate:[QuotationGuard]},
            { path: "notebook-preferences", component: NoteBookPreferenceComponent },
            { path: "stationery-preferences", component: StationeryPreferenceComponent },
            { path: "quotation", component: QuatationPageComponent },
            { path: "order-management", component: OrderManagementComponent},
            { path: "course-strength", component: CourseStrengthComponent},
            { path: "gradewise-report", component: GradewiseAcademicKitReport},
            { path: "restriction-codes", component: RestrictionCodeComponent},
            { path: "sa-gradewise-report", component: SystemAdminGradewiseAcademicKitReport},
            { path: "order-report", component: OrderSummaryReport},
            { path: "detailed-report", component: DetailedOrderReport},
            { path: "dashboard", component: DashboardComponent},
            { path: "grade-sku-setup", component: GradeSKUSetupComponent},
            { path: "milestone-setup", component: MilestoneSetupComponent},
            { path: "sa-order-report", component: SystemAdminOrderSummaryReport},
            { path: "sa-customerwise-summary-report", component: SystemAdminCustomerSummaryReport},
            { path: "sa-customerwise-detailed-report", component: SystemAdminCustomerDetailedReport},
            { path: "academic-year-setup", component: AcademicYearSetupListComponent },
            {
                path: "system-admin",
                loadChildren: () => import("./system-admin-orders/system-admin-order.module").then(m => m.SystemAdminOrdersModule),
            },
        ],
    },
];  

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent,
    PublisherPreferenceComponent,
    NoteBookPreferenceComponent,
    StationeryPreferenceComponent,
    QuatationPageComponent,
    AddMorePreferences,
    AddItemSidebar,
    AddMoreSubjectsComponent,
    AddMoreNoteBookBrandsComponent,
    AddMoreStationeryBrandsComponent,
    CopyTextbookQuotation,
    CopyNotebookQuotation,
    CopyStationeryQuotation,
    OrderManagementComponent,
    CourseStrengthComponent,
    PendingOrdersComponent,
    ProcessedOrdersComponent,
    GradewiseAcademicKitReport,
    UpdateStrengthComponent,
    RestrictionCodeComponent,
    AddRestrictionCode,
    SystemAdminGradewiseAcademicKitReport,
    OrderSummaryReport,
    DetailedOrderReport,
    DashboardComponent,
    AddEditSchoolStatus,
    GradeSKUSetupComponent,
    MilestoneSetupComponent,
    AddEditGradeSetupComponent,
    SystemAdminOrderSummaryReport,
    SystemAdminCustomerSummaryReport,
    SystemAdminCustomerDetailedReport,
    PublisherWorkListComponent,
    TextbookworkListComponent,
    ApprovePublisherComponent,
    ApproveTextbookComponent,
    AddEditAcademicYearSetupComponent,
    AddEditChangeCurrentYearComponent,
    AcademicYearSetupListComponent,
    AddTextbookComponent,
    AddPublisherComponent,
];

export const ScreensEntryComponents = [];
