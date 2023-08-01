import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtility, LookupService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';

enum Reports {
    gradewise_report = 'gradewise-report',
    order_report = 'order-report',
    detailed_report = 'detailed-report',
    sa_gradewise_report = 'sa-gradewise-report',
    sa_order_report = 'sa-order-report',
    sa_customerwise_summary_report='sa-customerwise-summary-report',
    sa_customerwise_detailed_report='sa-customerwise-detailed-report',
}

@Component({
    selector: 'report-sidebar',
    templateUrl: './report-sidebar.component.html',
    styleUrls: ['report-sidebar.component.scss']
})

export class ReportSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();

    academicYears: string[];

    reports = Reports;

    constructor(private lookupService: LookupService, private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
        this.getAcademicYears();
    }


    private getAcademicYears() {
        this.lookupService.getAcademicYears().subscribe((result) => {
            this.academicYears = result;
        });
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['/', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
