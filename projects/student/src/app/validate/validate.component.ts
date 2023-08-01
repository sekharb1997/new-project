import { Component, OnInit } from '@angular/core';
import { AppService, RoleService, UserAuthService } from 'projects/common/src/public-api';
import { Router } from '@angular/router';
import { AppConfigService, BaseService, CommonAPIConstant } from 'projects/common/src/lib';
import { CommonUtility } from 'projects/common/src/lib';
@Component({
    template: '',
})
export class ValidateComponent implements OnInit {

    constructor(private authService: UserAuthService,
        protected baseService: BaseService, private configService: AppConfigService,
        private router: Router,
        private appService: AppService,
        private roleService: RoleService) {
    }

    ngOnInit() {
        this.getToken();
        this.getColumnConfig();
        this.getSecurityGroups();
    }

    private getToken() {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        if (token) {
            window.sessionStorage.setItem('token', token);
            window.sessionStorage.setItem('orgCode', urlParams.get('code'));
            window.sessionStorage.setItem('appName', urlParams.get('appName'));
            window.sessionStorage.setItem('employeeId', urlParams.get('employeeId'));
            window.sessionStorage.setItem('employeeId', urlParams.get('employeeId'));
            window.sessionStorage.setItem('employeeName', urlParams.get('employeeName'));
            window.sessionStorage.setItem('school', urlParams.get('schoolName'));
            window.sessionStorage.setItem('userName', urlParams.get('userName'));
            setTimeout(() => {
                this.router.navigateByUrl('/', { preserveQueryParams: false });
            }, 900);
        }
    }

    private getColumnConfig() {
        this.appService.datatableSetup('STUDENT');
    }

    private getSecurityGroups() {
        this.roleService.getSecurityGroups('Student');
    }
}
