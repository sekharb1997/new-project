import { Component, Input } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { SchoolService } from "../../core/service";
import { Type } from "../../core/constant";
@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    apps: Apps[];

    isSchool: boolean;

    constructor(private appService: AppService,
        private router: Router,
        private roleService: RoleService,
        private schoolService: SchoolService,
        private themeHelper: ThemeHelpersService) { }

    ngOnInit() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
            this.themeHelper.updateListener('school:type', this.isSchool);
            // this.router.navigateByUrl(response.type === Type.school ? "/class-section" : "/degree-department", {
            //     preserveQueryParams: false,
            // });
        });
        this.getAppData();
    }

    private getAppData() {
        this.appService.get().subscribe((result) => {
            this.apps = result;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
