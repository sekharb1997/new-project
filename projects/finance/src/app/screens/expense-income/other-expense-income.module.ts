import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { OtherExpenseIncomeComponent } from "./other-expense-income.component";
import { OtherExpenseIncomeEntryComponents, OtherExpenseIncomeRoutingComponents, OtherExpenseIncomeRoutingModule } from "./other-expense-income-routing.module";

@NgModule({
    declarations: [
        OtherExpenseIncomeComponent,
        ...OtherExpenseIncomeRoutingComponents,
        ...OtherExpenseIncomeEntryComponents],
    imports: [
        OtherExpenseIncomeRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [...OtherExpenseIncomeEntryComponents],
})
export class OtherExpenseIncomeModule { }
