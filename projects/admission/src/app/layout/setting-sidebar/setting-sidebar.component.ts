import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtility, LookupService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';

enum Setting {
    EnquiryFormSetting = 'enquiry-form-setting',
    GenerateQRCode = 'generate-qr-code',
    Admissionfee= 'admission-fee'
}

@Component({
    selector: 'setting-sidebar',
    templateUrl: './setting-sidebar.component.html',
    styleUrls: ['setting-sidebar.component.scss']
})

export class SettingSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();
    setting = Setting;

    constructor(private lookupService: LookupService, private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['/settings', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
