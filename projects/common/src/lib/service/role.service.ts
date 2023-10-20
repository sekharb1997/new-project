import { Injectable } from "@angular/core";
import { BaseService } from './base.service';
import { AppConfigService } from './config.service';
import { CommonAPIConstant } from '../constants';
import { CommonUtility } from "../utilities";
import { Router } from "@angular/router";

@Injectable({
    providedIn: "root",
})
export class RoleService {

    private securityGroups: string[] = [];

    constructor(protected baseService: BaseService, private configService: AppConfigService, private router: Router) {
    }

    getSecurityGroups(module: string) {
        const reqParams = CommonUtility.convertObjectToParams({ module });
        this.baseService.get(`${this.configService._config.apiPath}${CommonAPIConstant.securityGroups}?${reqParams}`).subscribe((response: string[]) => {
            this.securityGroups = response;
            sessionStorage.setItem('security', JSON.stringify(this.securityGroups));
        }, error => {
            this.securityGroups = [];
            if(error.status === 400) {
                sessionStorage.clear();
                this.router.navigate(['/login']);
            }
        });
    }

    securityRights(securityGroup: string): boolean {
        if (Array.isArray(JSON.parse(sessionStorage.getItem('security')))) {
            return this.securityGroups.includes(securityGroup);
        }
        return false;
    }

}
