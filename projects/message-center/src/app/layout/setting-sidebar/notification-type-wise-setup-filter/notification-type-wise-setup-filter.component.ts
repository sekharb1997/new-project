import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import { RoleService } from "projects/common/src/lib";
import {NotificationType} from "models";

@Component({
  selector: 'notification-type-wise-setup-filter',
  templateUrl: './notification-type-wise-setup-filter.component.html',
  styleUrls: ['./notification-type-wise-setup-filter.component.scss']
})
export class NotificationTypeWiseSetupFilterComponent implements OnInit {

    notificationTypeOptions: string[] = [];
    group = new FormGroup({
        notificationType: new FormControl(NotificationType.SMS),
    });

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    ngOnInit(): void {
        console.log('ngOnInit'+this.notificationTypeOptions);
        if(this.securityRights("SMS_TEMPLATES_VIEW")){
            this.notificationTypeOptions.push(NotificationType.SMS);
        }
        if(this.securityRights("EMAIL_TEMPLATES_VIEW")){
            this.notificationTypeOptions.push(NotificationType.EMAIL);
        }
        if(this.securityRights("PUSH_NOTIFICATION_TEMPLATES_VIEW")){
            this.notificationTypeOptions.push(NotificationType.PUSH_MOBILE);
        }  
        console.log('smc '+this.notificationTypeOptions);
    }

    constructor(
        private roleService: RoleService,)
        {}

    view() {
        if (this.group.invalid) {
            return;
        }
        const formValue = this.group.value;
        const result: Record<string, string> = {
            notificationType: formValue.notificationType
        };
        this.reportClick.emit(result);
    }

    
    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

}
