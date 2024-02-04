import { Component, Input, OnInit } from "@angular/core";
import { LookupCategory, MessageAttendance, NotificationType, ReportCategory, Template } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, LookupService, RoleService } from "projects/common/src/public-api";
import { MessageService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";
import { AngularEditorConfig } from "@kolkov/angular-editor";

interface MessageValues {
    [key: number]: string;
}

@Component({
    selector: 'followup-enquiry-notification',
    templateUrl: './followup-enquiry-notification.component.html',
    styleUrls: ['./followup-enquiry-notification.component.scss']
})
export class FollowupEnquiryNotificationComponent implements OnInit {

    @Input() selectedCategory: any = {};
    @Input() reportType = '';
    @Input() profileType = '';
    @Input() textToDisplay = '';
    notificationType = 'SMS';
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
    isSubject = false;
    isMessageBody = false;
    scheduleMessage = false;
    submitted = false;
    isDltTemplate = false;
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

    classOfAdmissionList: any = [];
    classOfAdmission: any;

    constructor(
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private roleService: RoleService,
        private toastr: ToastrService,
        private lookupService: LookupService,
    ) {
        this.notificationTypes = Object.keys(NotificationType)
            .map(label => ({ label, value: NotificationType[label] }));
    }

    ngOnInit(): void {
        this.getClassOfAdmission();
    }

    private checkForMobilesEmployee() {
        if (this.classOfAdmission?.length > 0) {
            for (const l of this.classOfAdmission) {
                if (l.primaryPhoneList?.length <= 0) {
                    this.isAllMobileExist = false;
                }
            }
        }
    }

    filter() {
        if (this.profileType === 'Enquiries' && (!this.classOfAdmission || this.classOfAdmission?.length == 0)) {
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

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    private getTemplate(templateName: string) {
        const category = ReportCategory.FOLLOWUP_ENQUIRY_NOTIFICATION;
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
                if (this.reportType === 'FollowUp Enquiry Notification') {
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

    private processMessage() {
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

    private createAnswers() {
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

    private smsSend() {
        let category = ReportCategory.FOLLOWUP_ENQUIRY_NOTIFICATION;
        switch (this.reportType) {
            case 'FollowUp Enquiry Notification': {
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
                if (!this.classOfAdmission || this.classOfAdmission?.length == 0) {
                    this.toastr.error('Class of Admission is required.');
                    return;
                }
                const reportBody = {
                    subject: this.subject,
                    body: this.messageBody,
                    dltTemplateId: this.dltTemplateId,
                    courseList: this.classOfAdmission,
                    notificationType: this.notificationType,
                    templateName: this.reportType,
                    category: category
                };
                this.spinner.show();
                this.messageService.sendFollowUpEnquiryNotification(reportBody).subscribe((list: MessageAttendance[]) => {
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

    private getClassOfAdmission() {
        this.lookupService.lookup(LookupCategory.CLASS_OF_ADMISSION).subscribe((result) => {
            this.classOfAdmissionList = result;
          }, (error) => { }
          );
    }
}