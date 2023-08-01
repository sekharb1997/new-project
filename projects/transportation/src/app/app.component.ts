import { Component, OnInit } from '@angular/core';
import { RoleService, UserAuthService } from 'projects/common/src/public-api';
import { Location } from '@angular/common';
import { AppService } from 'projects/common/src/lib';
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

    constructor(
        private authService: UserAuthService,
        private roleService: RoleService,
        private appService: AppService) {
    }

    ngOnInit() {
        // this.getToken();
        this.getColumnConfig();
        this.getSecurityGroups();

    }

    private getToken() {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        if (token) {
            this.authService.saveToken(token);
        }
        const employeName = urlParams.get('employeeName');
        if (employeName) {
            this.authService.saveEmployeeName(employeName)
        }
        const schoolName = urlParams.get('schoolName');
        if (schoolName) {
            this.authService.saveSchoolName(schoolName)
        }
    }

    private getSecurityGroups() {
        this.roleService.getSecurityGroups('Transport');
    }

    private getColumnConfig() {
        this.appService.datatableSetup('TRANSPORT');
    }
}
