import { Component, EventEmitter, Output } from '@angular/core';
import { Apps } from 'models';
import { AppService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';
@Component({
    selector: 'header-bar',
    templateUrl: './header-bar.component.html',
    styleUrls: ['header-bar.component.scss']
})

export class HeaderBarComponent {

    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    openReport: EventEmitter<void> = new EventEmitter();

    apps: Apps[];

    constructor(private appService: AppService, private roleService: RoleService) {
    }

    ngOnInit() {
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
}
