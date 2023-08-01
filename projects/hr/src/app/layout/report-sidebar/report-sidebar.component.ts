import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtility, LookupService } from 'projects/common/src/public-api';
import { EmployeeService } from '@hr-core';
import { RoleService } from 'projects/common/src/lib';
enum Reports {
    Birthday = 'birthday',
    Contact = 'contact',
    MissingInfo = 'missing-info',
    Employee = 'employee'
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
    missingFieldData: any[];
    reports = Reports;

    constructor(private lookupService: LookupService, private router: Router, private employeeService: EmployeeService, private roleService: RoleService) {
    }

    ngOnInit() {
        this.getAcademicYears();
        this.getEmployeeMissingField();
    }


    private getEmployeeMissingField() {
        this.missingFieldData = [];
        this.employeeService.getEmployeeMissingFields().subscribe((result) => {
            for (const key in result) {
                const element = result[key];
                this.missingFieldData.push({
                    name: element.fieldName,
                    id: key,
                });
            }
        });
    }

    private getAcademicYears() {
        this.lookupService.getAcademicYears().subscribe((result) => {
            this.academicYears = result;
        });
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
