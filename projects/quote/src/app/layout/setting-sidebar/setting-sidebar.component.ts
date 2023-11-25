import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';
enum Reports {
    GradeSetup = 'grade-sku-setup',
    milestone = 'milestone-setup',
    AcadenicYearSetup = 'academic-year-setup',
    StudentStrength = 'course-strength',
    copyFromPreviousYear = 'copy-from-previous-year'
}
@Component({
    selector: 'setting-sidebar',
    templateUrl: './setting-sidebar.component.html',
    styleUrls: ['setting-sidebar.component.scss']
})

export class SettingsSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();


    reports = Reports;



    constructor(private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
