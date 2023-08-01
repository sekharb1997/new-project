import {Component, EventEmitter, Output} from '@angular/core';
import {Router} from '@angular/router';
import {RoleService} from '../../../../../common/src/lib';

enum Reports {
    Shift = 'shift',
    Device = 'device',
    BiometricConfig = 'biometric-config',
    BiometricUserMapping = 'biometric-user-mapping'
}

@Component({
    selector: 'setting-sidebar',
    templateUrl: './setting-sidebar.component.html',
    styleUrls: ['./setting-sidebar.component.scss']
})
export class SettingSidebarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();
    reports = Reports;

    constructor(private router: Router, private roleService: RoleService) {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['', type];
        this.router.navigate(route, {queryParams: data});
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

}
