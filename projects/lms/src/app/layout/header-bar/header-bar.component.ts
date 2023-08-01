import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps } from "models";
import { AppService, RoleService } from "projects/common/src/public-api";

@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    @Output()
    openSetting: EventEmitter<void> = new EventEmitter();
    @Output()
    openReport: EventEmitter<void> = new EventEmitter();
    apps: Apps[];
    appName: any;

    constructor(private appService: AppService, private roleService: RoleService) {
    }

    ngOnInit() {
        this.appName = window.sessionStorage.getItem('appName');
        this.getAppData();
    }

    private getAppData() {
        this.appService.get().subscribe(result => {
            this.apps = result;
        })
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    showAssignnmets(): boolean{
        if (window.sessionStorage.getItem('appName') === 'SmartParent') {
            return false;
        } else {
            return true;
        }
    }
}
