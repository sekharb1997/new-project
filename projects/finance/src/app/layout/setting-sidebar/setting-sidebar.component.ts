import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtility, LookupService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';

enum Setting {
    Salary = 'salary-component',
    Fees = 'fee-setup',
    Payment = 'paymentgateway',
    Concession = 'concession',
    FeeMapping = 'fee-category',
    FeeHeads = 'fee-heads',
    BankAccount = 'bank-account-setup',
    FeeReceipt = 'fee-receipt-template',
    OtherIncomeExpenseCategories = 'other-income-expense-category',
    RazorPay = 'razorpay-config',
    OnePayGatewaySetup = 'one-pay-gateway-setup'
}

@Component({
    selector: 'setting-sidebar',
    templateUrl: './setting-sidebar.component.html',
    styleUrls: ['setting-sidebar.component.scss']
})

export class SettingSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();
    setting = Setting;

    constructor(private lookupService: LookupService, private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['/setting', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
