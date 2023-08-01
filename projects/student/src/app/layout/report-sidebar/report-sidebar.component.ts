import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtility, LookupService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';

enum Reports {
    Birthday = 'birthday',
    Contact = 'contact',
    Dropout = 'dropout',
    MissingInfo = 'missing',
    Strength = 'strength',
    ViewAll = 'viewall'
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
        let route: string[] = ['/reports', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
