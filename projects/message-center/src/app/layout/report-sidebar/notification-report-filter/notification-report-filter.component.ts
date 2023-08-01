import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {NotificationType} from "models";
import {BsDatepickerConfig} from "ngx-bootstrap/datepicker";
import {ToastrService} from "ngx-toastr";
import { RoleService } from "projects/common/src/public-api";

@Component({
  selector: 'notification-report-filter',
  templateUrl: './notification-report-filter.component.html',
  styleUrls: ['./notification-report-filter.component.scss']
})
export class NotificationReportFilterComponent implements OnInit {

    notificationTypeOptions: string[] = [];
    frmRequest = new FormGroup({
        notificationType: new FormControl(NotificationType.SMS),
        dateRange: new FormControl()
    });
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    minStartDate: Date;
    maxDate = new Date();
    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    ngOnInit(): void {
        if(this.securityRights("SMS_DELIVERY_REPORT"))
        {
            this.notificationTypeOptions.push(NotificationType.SMS);
        }
        if(this.securityRights("EMAIL_DELIVERY_REPORT"))
        {
            this.notificationTypeOptions.push(NotificationType.EMAIL);
        }
        if(this.securityRights("PUSH_NOTIFICATION_DELIVERY_REPORT"))
        {
            this.notificationTypeOptions.push(NotificationType.PUSH_MOBILE);
        }
    }

    constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
        private roleService: RoleService) {
    }

    showReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        if (this.frmRequest.value.dateRange == null) {
            this.toastr.error('Please select date range');
            return;
        }
        this.reportClick.emit({
            dateRange: this.frmRequest.value?.dateRange ? this.frmRequest.value?.dateRange : null,
            notificationType: formValue.notificationType
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
