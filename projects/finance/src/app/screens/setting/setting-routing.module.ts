import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { SalaryListComponent } from './salary-component/list/list.component';
import { AddEditSalaryComponent } from './salary-component/add-edit/add-edit.component';
import { ConcessionComponent } from './concession/concession.component';
import { PaymentGatewayComponent } from './paymentgateway/paymentgateway.component';
import { FeeSetupComponent } from './fee-setup/fee-setup.component';
import { CopyFeeSetupComponent } from './fee-setup/copy-fee-setup/copy-fee-setup.component';
import { SelectFeesCopiedPopupComponent } from './fee-setup/select-fees-copied-popup/select-fees-copied-popup.component';
import { SelectClassroomPopupComponent } from './fee-setup/select-classroom-popup/select-classroom-popup.component';
import { CopyToPopupComponent } from './fee-setup/copy-to-popup/copy-to-popup.component';
import { AddEditFeeSetupPopupComponent } from './fee-setup/add-edit-fee-setup-popup/add-edit-fee-setup-popup.component';
import { AddEditConcessionkPopupComponent } from './concession/add-edit-popup/add-edit-popup.component';
import { AddEditPayGatewayPopupComponent } from './paymentgateway/add-edit-popup/add-edit-popup.component';
import { FeeCategoryMappingComponent } from './fee-category-mapping/fee-category-mapping.component';
import { FinanceFeeTermComponent } from './fee-term/fee-term.component';
import { AddEditTermComponent } from './fee-term/add-edit-term/add-edit-term.component';
import { AddEditFeeComponent } from './fee-term/add-edit-fee/add-edit-fee.component';
import { BankAccountSetupComponent } from "./bank-account-setup/list/list.component";
import { AddEditBankAccountComponent } from "./bank-account-setup/add-edit/add-edit.component";
import { FeeReceiptTemplateComponent } from "./fee-receipt-template/list/list.component";
import { AddEditFeeReceiptTemplateComponent } from "./fee-receipt-template/add-edit/add-edit.component";
import { PreviewTemplateComponent } from "./fee-receipt-template/preview-template/preview-template.component";
import { OtherIncomeExpenseCategoryComponent } from "./other-income-expense-category/other-income-expense-category.component";
import { AddEditSubCategoryComponent } from "./other-income-expense-category/add-edit-sub-category/add-edit-sub-category.component";
import { AddEditCategoryComponent } from "./other-income-expense-category/add-edit-category/add-edit-category.component";
import { AddFeeSetupPopupComponent } from "./fee-setup/add-fee-setup-popup/add-fee-setup-popup.component";
import { RazorPayConfigComponent } from "./razonpay-config/list/list.component";
import { OnePayGatewayComponent } from "./one-pay-gateway/one-pay-gateway.component";
import { AddEditMerchantPopupComponent } from "./one-pay-gateway/add-edit-merchant-popup/add-edit-merchant-popup.component";
import { AddEditProductIdPopupComponent } from "./one-pay-gateway/add-edit-product-id-popup/add-edit-product-id-popup.component";
import { AddEditFeeHeadPopupComponent } from "./one-pay-gateway/add-edit-fee-head-popup/add-edit-fee-head-popup.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "salary-component", pathMatch: "full" },
            { path: "salary-component", component: SalaryListComponent },
            { path: "concession", component: ConcessionComponent },
            { path: "paymentgateway", component: PaymentGatewayComponent },
            { path: "fee-setup", component: FeeSetupComponent },
            { path: "fee-category", component: FeeCategoryMappingComponent },
            { path: "fee-heads", component: FinanceFeeTermComponent },
            { path: "bank-account-setup", component: BankAccountSetupComponent },
            { path: "fee-receipt-template", component: FeeReceiptTemplateComponent },
            { path: "other-income-expense-category", component: OtherIncomeExpenseCategoryComponent },
            { path: "razorpay-config", component: RazorPayConfigComponent },
            { path: "one-pay-gateway-setup", component: OnePayGatewayComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule { }

export const SettingRoutingComponents = [
    SettingComponent,
    SalaryListComponent,
    ConcessionComponent,
    PaymentGatewayComponent,
    FeeSetupComponent,
    CopyFeeSetupComponent,
    SelectFeesCopiedPopupComponent,
    SelectClassroomPopupComponent,
    CopyToPopupComponent,
    AddEditFeeSetupPopupComponent,
    AddFeeSetupPopupComponent,
    FeeCategoryMappingComponent,
    FinanceFeeTermComponent,
    BankAccountSetupComponent,
    FeeReceiptTemplateComponent,
    OtherIncomeExpenseCategoryComponent,
    RazorPayConfigComponent,
    OnePayGatewayComponent
];

export const SettingEntryComponents = [AddEditSalaryComponent, AddEditConcessionkPopupComponent, AddEditPayGatewayPopupComponent, AddEditTermComponent, AddEditFeeComponent, AddEditBankAccountComponent, AddEditFeeReceiptTemplateComponent, PreviewTemplateComponent, AddEditCategoryComponent, AddEditSubCategoryComponent, AddEditMerchantPopupComponent, AddEditProductIdPopupComponent, AddEditFeeHeadPopupComponent];
