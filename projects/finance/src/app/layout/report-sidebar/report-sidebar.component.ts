import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';
enum Reorts {
    Payroll = 'view-payroll',
    FeeSummary = 'student-fee-summary',
    Payment = 'salary-payment',
    FeeDue= 'student-fee-due',
    BankStatement = 'bank-statement',
    PurchasePayment = 'purchase-payment',
    FeePaymentStatus = 'fee-payment-status',
    FeeCollectionsByCasier = 'fee-collections-by-casier',
    ConcessionReport = 'concession-report',
    FeeHeadWiseCollection = 'feeheadwisecollection',
    FeeCollectionSummary = 'fee-collection-summary'
}

@Component({
    selector: 'report-sidebar',
    templateUrl: './report-sidebar.component.html',
    styleUrls: ['report-sidebar.component.scss']
})

export class ReportSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();
    reports = Reorts;

    constructor(private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['/report', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
