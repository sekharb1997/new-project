import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ProfileType} from "../../../../../../model/enum/ProfileType";
import {FormControl, FormGroup} from "@angular/forms";
import { RoleService } from 'projects/common/src/public-api';

@Component({
    selector: 'profile-type-wise-setup-filter',
    templateUrl: './profile-type-wise-setup-filter.component.html',
    styleUrls: ['./profile-type-wise-setup-filter.component.scss']
})
export class ProfileTypeWiseSetupFilterComponent implements OnInit {

    profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
    group = new FormGroup({
        profileType: new FormControl(ProfileType.Student),
    });

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private roleService: RoleService) {}
    ngOnInit(): void {
    }

    view() {
        if (this.group.invalid) {
            return;
        }
        const formValue = this.group.value;
        const result: Record<string, string> = {
            profileType: formValue.profileType
        };
        this.reportClick.emit(result);
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
