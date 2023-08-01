import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Type } from "../../core/constant";
@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    openReport: EventEmitter<void> = new EventEmitter();
    apps: Apps[];

    isSchool: boolean;

    constructor(private appService: AppService,
        private router: Router,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService) { }

    ngOnInit() {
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
