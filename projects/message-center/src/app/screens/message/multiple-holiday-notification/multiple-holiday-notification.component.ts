import { Component, Input, OnInit } from "@angular/core";
import { MessageAttendance, MessageEmployee, NotificationType, ReportCategory, Template } from "models";
import { BsDatepickerConfig, DatepickerDateCustomClasses } from "ngx-bootstrap/datepicker";
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, DefaultDateOption, RoleService } from "projects/common/src/public-api";
import { MessageService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";
import { ShowDetailsComponent } from "../show-details/show-details.component";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AngularEditorConfig } from "@kolkov/angular-editor";

interface MessageValues {
    [key: number]: string;
}

@Component({
    selector: 'multiple-holiday-notification',
    templateUrl: './multiple-holiday-notification.component.html',
    styleUrls: ['./multiple-holiday-notification.component.scss']
})
export class MultipleHolidayNotificationComponent implements OnInit {

    @Input() selectedCategory: any = {};
    @Input() reportType = '';
    @Input() profileType = '';
    @Input() textToDisplay = '';
    notificationType = 'SMS';
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    dateCustomClasses: DatepickerDateCustomClasses[];
    maxDate: Date;
    classroomIdList: number[] = [];
    empdepartments: string[];
    empdepartment: string[] = null;
    employeeList: MessageEmployee[];
    employeeProfileIdList: any[] = [];

    date: any = new Date();
    isFiltered = false;
    template = null;
    templates = [];
    isNoTemplate = true;
    templateName = '';
    notificationTypes: { label: string; value: any }[];
    isAllMobileExist = true;
    messageBody = '';
    dltTemplateId = '';
    hasVariables = false;
    templateId: any = null;
    subject = null;
    showDetailsModalRef: BsModalRef;
    loading = false;
    isSubject = false;
    isMessageBody = false;
    scheduleMessage = false;
    isDltTemplate = false;
    submitted = false;
    list: MessageAttendance[];

    variables: string[] = ['{#var#}'];
    messageValues: MessageValues = {};

    config: AngularEditorConfig = {
        editable: false,
        spellcheck: true,
        height: '15rem',
        minHeight: '5rem',
        placeholder: 'Enter text here...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        toolbarHiddenButtons: [
            ['bold']
        ],
        customClasses: [
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            }
        ]
    };

    constructor(
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private roleService: RoleService,
        private toastr: ToastrService,
        private modalService: BsModalService
    ) {
        this.notificationTypes = Object.keys(NotificationType)
            .map(label => ({ label, value: NotificationType[label] }));
    }

    ngOnInit(): void {
        if (this.profileType === 'Employee') {
            this.getDepartments();
        }
    }

    classroomChangedMultiple(event) {
        this.isFiltered = false;
    }

    onEmpDepartmentChanged() {
        if (this.empdepartment?.length <= 0) {
            this.empdepartment = [];
            this.toastr.error('Department is required');
            return;
        }
        this.spinner.show();
        this.messageService.getEmployeesByDepartmetns(this.empdepartment).subscribe((employeeList: MessageEmployee[]) => {
            this.employeeList = employeeList;
            if (this.employeeList && this.employeeList.length > 0) {
                this.employeeList.forEach(item => {
                    this.employeeProfileIdList.push(item['employeeProfileId']);
                });
            }
            this.spinner.hide();
        },
            error => {
                this.employeeList = [];
                this.spinner.hide();
            });
    }

    private checkForMobilesEmployee() {
        if (this.employeeList?.length > 0) {
            for (const l of this.employeeList) {
                if (l.primaryPhoneList?.length <= 0) {
                    this.isAllMobileExist = false;
                }
            }
        }
    }

    filter() {
        if (this.profileType === 'Student' && this.classroomIdList.length == 0) {
            this.toastr.error('Please select input filters to view the records.');
            return;
        }
        if (this.profileType === 'Employee' && (this.empdepartment == null || this.empdepartment.length == 0)) {
            this.toastr.error('Please select input filters to view the records.');
            return;
        }
        this.isFiltered = true;
        this.checkForMobilesEmployee();
        this.notificationTypeChanged();
    }

    notificationTypeChanged() {
        this.templateName = '';
        this.template = null;
        this.templates = [];
        this.messageBody = '';
        this.dltTemplateId = '';
        this.isMessageBody = false;
        this.isSubject = false;
        this.submitted = false;
        this.templateId = null;
        this.hasVariables = false;
        this.getTemplate(this.templateName);
    }

    private getDepartments() {
        this.spinner.show();
        this.messageService.getDepartments().subscribe((departments: string[]) => {
            this.spinner.hide();
            this.empdepartments = departments;
        },
            error => {
                this.empdepartments = [];
                this.spinner.hide();
            });
    }

    showDetails() {
        var list = this.list;
        const initialState = {
            basicList: list,
            loading: this.loading,
            profileType: this.profileType,
            reportType: this.reportType,
            employeeList: this.employeeList,
            classroomIdList: this.classroomIdList
        };
        this.showDetailsModalRef = this.modalService.show(ShowDetailsComponent, {
            initialState, class: "modal-xl", backdrop: 'static',
            keyboard: false
        });
        this.showDetailsModalRef.content.onClose.subscribe((result) => {
            if (result) {
                console.log('result : ' + result);
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    getTemplate(templateName: string) {
        const category = this.profileType === 'Student' ? ReportCategory.STUDENT_HOLIDAY_NOTIFICATION_MULTI_DAY : ReportCategory.EMPLOYEE_HOLIDAY_NOTIFICATION_MULTI_DAY;
        if (!category) {
            return;
        }
        this.spinner.show();
        let searchData;
        if (CommonUtility.isEmpty(templateName)) {
            searchData = {
                notificationType: this.notificationType,
                category
            };
        } else {
            searchData = {
                notificationType: this.notificationType,
                category,
                templateName
            };
        }
        this.messageService.getAllTemplates(searchData).subscribe((result: Template[]) => {
            this.isNoTemplate = false;
            if (result && result.length > 0) {
                if (CommonUtility.isEmpty(searchData.templateName)) {
                    this.templates = result;
                    if (this.templates && this.templates.length == 1) {
                        this.templateId = this.templates[0].templateName;
                        this.templateNameChange(this.templates[0]);
                    }
                }
                if (this.reportType === 'Multiple Holiday Notification') {
                    this.template = result.filter(ele => ele['type'] === this.notificationType);
                    if (this.templates && this.templates.length == 1) {
                        this.templateId = this.templates[0].templateName;
                        this.templateNameChange(this.templates[0]);
                    }
                }
            } else {
                this.isNoTemplate = true;
                this.template = null;
                this.messageBody = '';
                this.templateName = '';
                this.subject = '';
            }
            this.spinner.hide();
        },
            error => {
                this.template = null;
                this.spinner.hide();
                if (error.status == 406) {
                    this.isNoTemplate = true;
                    this.toastr.error('No Template is found for the given type and/or category', 'Error');
                }
            });
    }

    templateNameChange(template) {
        this.templateName = template.templateName;
        this.dltTemplateId = template.dltTempalteId;
        this.messageBody = template.body;
        this.subject = template.subject;
        this.hasVariables = false;
        this.processMessage();
    }

    processMessage() {
        if (this.messageBody != null && this.messageBody != '' && this.messageBody.includes('{#var#}')) {
            this.hasVariables = true;
        }
    }

    printValue($event) {
        this.messageValues[$event.index] = $event.value;
    }

    sendMessage() {
        this.createAnswers();
        this.smsSend();
    }

    createAnswers() {
        if (this.messageBody != null && this.messageBody != '' && this.messageBody.includes('{#var#}')) {
            this.variables.forEach(value => {
                let index = 0;
                let i = 0;
                let startIndex = 0;
                while ((index = this.messageBody.indexOf(value, startIndex)) > -1) {
                    startIndex = index + 1;
                    let value = '';
                    if (this.messageValues[i]) {
                        value = this.messageValues[i];
                    }
                    this.messageBody = this.messageBody.replace('{#var#}', value);
                    i++;
                }
            });
        }
    }

    smsSend() {
        let category = this.profileType === 'Student' ? ReportCategory.STUDENT_HOLIDAY_NOTIFICATION_MULTI_DAY : ReportCategory.EMPLOYEE_HOLIDAY_NOTIFICATION_MULTI_DAY;
        switch (this.reportType) {
            case 'Multiple Holiday Notification': {
                this.submitted = true;
                if (this.templateId === null || this.templateId === '') {
                    return;
                }
                if ((this.notificationType === 'SMS' || this.notificationType === 'PUSH_MOBILE') && this.messageBody === '') {
                    return;
                }

                if (this.dltTemplateId === '' && this.notificationType === 'EMAIL') {
                    this.isDltTemplate = false;
                } else if (this.dltTemplateId === '' && this.notificationType === NotificationType.SMS) {
                    this.isDltTemplate = true;
                    return;
                }
                if (this.messageBody === '' || (this.subject === '' && this.notificationType === 'EMAIL')) {
                    this.isMessageBody = (this.messageBody === '');
                    if (this.notificationType === 'EMAIL') {
                        this.isSubject = (this.subject === '');
                    }
                    return;
                } else {
                    this.isMessageBody = false;
                    this.isSubject = false;
                }
                if (this.profileType === 'Student') {
                    if (!this.classroomIdList || this.classroomIdList.length == 0) {
                        this.toastr.error('Classroom is required.');
                        return;
                    }
                }
                if (this.profileType === 'Employee' && (this.reportType == 'Multiple Holiday Notification')) {
                    if (!this.empdepartment || this.empdepartment.length == 0) {
                        this.toastr.error('Department is required.');
                        return;
                    }
                }
                const reportBody = {
                    subject: this.subject,
                    body: this.messageBody,
                    classroomIdList: this.classroomIdList,
                    employeeProfileIdList: this.employeeProfileIdList,
                    dltTemplateId: this.dltTemplateId,
                    notificationType: this.notificationType,
                    category: category
                };
                this.spinner.show();
                this.messageService.sendGeneralNotification(reportBody).subscribe((list: MessageAttendance[]) => {
                    this.spinner.hide();
                    this.toastr.success('Message sent successfully', 'Success');
                    setTimeout(() => {
                        window.location.reload();
                    }, 500);
                    this.spinner.show();
                    this.messageService.getSMSCredits().subscribe((credits: any) => {
                        this.messageService.creditMessages.emit(credits);
                        this.spinner.hide();
                    },
                        error => {
                            this.messageService.creditMessages.emit('0');
                            this.spinner.hide();
                        });
                },
                    error => {
                        this.spinner.hide();
                        if (error.status == 406 || error.status == 500) {
                            this.toastr.error(error['error'].message, 'Error');
                        } else {
                            this.toastr.error('There is some error', 'Error');
                        }
                    });
            }
        }
    }
}