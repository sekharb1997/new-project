import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { NgxSpinnerService } from "ngx-spinner";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Subject } from "rxjs";
import { RoleService } from 'projects/common/src/public-api';
import { SettingService } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { SecurityService } from 'projects/security/src/app/core';

@Component({
    selector: 'app-application-setting',
    templateUrl: './application-setting.component.html',
    styleUrls: ['./application-setting.component.scss']
})
export class ApplicationSettingComponent implements OnInit {
    onClose: Subject<boolean> = new Subject();
    configs: any[] = [];
    isEdit: boolean = false;
    securityRoleList = [];
    rollNbr: any;
    admissionNumber: any;
    roles: any;
    restrictTeacher: any;
    syncStudent: any;
    salaryCalc: any;
    autoCreateParentAccount: any;
    payrollCutoff:any;
    days: any;
    isDay = false;

    constructor(private settingService: SettingService,
        private roleService: RoleService,
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private securityService: SecurityService) {
    }

    edit() {
        this.isEdit = true;
    }

    save() {
        this.isDay = false;
        if (this.restrictTeacher === 'Yes') {
            if (this.roles.length == 0) {
                this.toastr.error('Select at least one role or unselect Restrict Teacher', 'Error');
                return;
            }
        }
        if (this.configs && this.configs.length > 0) {
            this.configs.forEach(item => {
                if (item['name'] === 'DATATABLE_SETUP_ROLL_ADMN') {
                    item['value'] = [];
                    if (this.rollNbr) {
                        item['value'].push('rollNbr');
                    }
                    if (this.admissionNumber) {
                        item['value'].push('admissionNumber');
                    }
                }
                if (item['name'] === 'RESTRICTED_TEACHER_ROLES') {
                    item['value'] = [];
                    if (this.roles && this.roles.length > 0) {
                        this.roles.forEach(ele => {
                            if(ele) {
                                if(this.restrictTeacher === 'No') {
                                    item['value'] = [];
                                } else {
                                    item['value'].push(ele);
                                }
                            }
                        });
                    }
                }
                if (item['name'] === 'RESTRICT_TEACHERS') {
                    item['value'] = [];
                    if (this.restrictTeacher === 'Yes') {
                        item['value'].push('Y');
                    } else {
                        item['value'].push('N');
                    }
                }
                if(item['name'] === 'SYNC_STUDENTS_WITH_ONLINE_STORE') {
                    item['value'] = [];
                    if (this.syncStudent === 'Yes') {
                        item['value'].push('Y');
                    } else {
                        item['value'].push('N');
                    }
                }
                if(item['name'] === 'LOP_SALARY_CALCULATION') {
                    item['value'] = [];
                    if (this.salaryCalc === 'Calendar Days') {
                        item['value'].push('Calendar Days');
                    } else {
                        item['value'].push('Working Days');
                    }
                }
                if(item['name'] === 'PAYROLL_CUTOFF_DATE') {
                    item['value'] = [];
                    if (this.payrollCutoff === 'Last day of Month') {
                        item['value'].push('Last day of Month');
                    } else {
                        if(this.days == null || this.days == '') {
                            this.isDay = true;
                            return;
                        } else {
                            this.isDay = false;
                        }
                        item['value'].push('Choose a day' + this.days);
                    }
                }
                if (item['name'] === 'AUTO_CREATE_PARENT_ACCOUNT') {
                    item['value'] = [];
                    if (this.autoCreateParentAccount === 'AutoYes') {
                        item['value'].push('Y');
                    } else {
                        item['value'].push('N');
                    }
                }
            })
        }
        if (this.isDay) {
            return;
        }
        this.spinner.show();
        this.settingService.updateApplicationSetting(this.configs).subscribe((res) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
            this.get();
            this.isEdit = false;
        },
            error => {
                this.isEdit = false;
                this.spinner.hide();
                this.toastr.error(error?.error?.message, 'Error');
            });
    }

    ngOnInit() {
        this.get();
        this.securityService.assignRole().subscribe(result => {
            this.securityRoleList = result.map(x => x.roleName);
        });
    }

    private get() {
        this.configs = [];
        this.spinner.show();
        this.settingService.getApplicationSettings().subscribe((res) => {
            this.configs = res;
            if (this.configs && this.configs.length > 0) {
                this.configs.forEach(item => {
                    if (item['name'] === 'RESTRICTED_TEACHER_ROLES') {
                        this.roles = item['value'] ? item['value'] : null;
                    } else if (item['name'] === 'RESTRICT_TEACHERS') {
                        this.restrictTeacher = item['value'] && item['value'][0] === 'Y' ? 'Yes' : 'No';
                    }  else if (item['name'] === 'SYNC_STUDENTS_WITH_ONLINE_STORE') {
                        this.syncStudent = item['value'] && item['value'][0] === 'Y' ? 'Yes' : 'No';
                    } else if (item['name'] === 'LOP_SALARY_CALCULATION') {
                        this.salaryCalc = item['value'] && item['value'][0] === 'Calendar Days' ? 'Calendar Days' : 'Working Days';
                    } else if (item['name'] === 'PAYROLL_CUTOFF_DATE') {
                        this.payrollCutoff = item['value'] && item['value'][0] === 'Last day of Month' ? 'Last day of Month' : item['value'][0];
                        if(item['value'] && item['value'][0] !== 'Last day of Month') {
                            let day = item['value'][0];
                            this.days = day && day.substring(12, day.length);
                            this.payrollCutoff = day.substring(0, day.length - this.days.length);
                        }
                    } else if (item['name'] === 'AUTO_CREATE_PARENT_ACCOUNT') {
                        this.autoCreateParentAccount = item['value'] && item['value'][0] === 'Y' ? 'AutoYes' : 'AutoNo';
                    } else if (item['name'] === 'DATATABLE_SETUP_ROLL_ADMN') {
                        const data = item['value'] ? item['value'] : null;
                        if (data && data.length > 0) {
                            data.forEach(l => {
                                if (l === 'rollNbr') {
                                    this.rollNbr = true;
                                }
                                if (l === 'admissionNumber') {
                                    this.admissionNumber = true;
                                }
                            })
                        }
                    }
                });
            }
            this.spinner.hide();
        },
            error => {
                this.configs = [];
                this.spinner.hide();
                this.toastr.error(error?.error?.message, 'Error');
            });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    cancel() {
        this.get();
        this.admissionNumber = false;
        this.rollNbr = false;
        this.isEdit = false;
    }

    saveClose() {
        this.onClose.next(true);
    }

}
