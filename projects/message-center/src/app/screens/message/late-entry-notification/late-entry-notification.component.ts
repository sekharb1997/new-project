import { Component, Input, OnInit } from "@angular/core";
import { MessageAttendance, NotificationType, ReportCategory, Shift, Template } from "models";
import { BsDatepickerConfig, DatepickerDateCustomClasses } from "ngx-bootstrap/datepicker";
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, DefaultDateOption, RoleService } from "projects/common/src/public-api";
import { MessageService } from "../../../core/service";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";
import { ShowDetailsComponent } from "../show-details/show-details.component";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AngularEditorConfig } from "@kolkov/angular-editor";

interface MessageValues {
  [key: number]: string;
}

@Component({
  selector: 'late-entry-notification',
  templateUrl: './late-entry-notification.component.html',
  styleUrls: ['./late-entry-notification.component.scss']
})
export class LateEntryNotificationComponent implements OnInit {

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
  shifts: Shift[] = [];
  shift: Shift[] = [];
  lateEntrylist = [];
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
      this.getShifts();
    }
  }

  classroomChangedMultiple(event) {
    this.isFiltered = false;
    if (this.reportType === 'Late Entry Notification') {
      this.shift = [];
      this.templates = [];
      this.template = null;
      this.templateName = '';
      this.isNoTemplate = true;
      this.getShifts();
    }
  }

  onShiftChanged() {
    this.isFiltered = false;
    this.lateEntrylist = [];
  }

  notificationTypeChanged() {
    this.templateName = '';
    this.template = null;
    this.templates = [];
    this.messageBody = '';
    this.dltTemplateId = '';
    this.templateId = null;
    this.hasVariables = false;
    this.isMessageBody = false;
    this.isSubject = false;
    this.submitted = false;
    this.getTemplate(this.templateName);
  }

  private getShifts() {
    this.spinner.show();
    this.messageService.getShiftsVersion2(this.profileType, this.classroomIdList).subscribe((shifts: Shift[]) => {
      this.spinner.hide();
      this.shifts = shifts;
    },
      error => {
        this.shifts = [];
        this.spinner.hide();
      });
  }

  filter() {
    if (this.profileType === 'Student' && this.classroomIdList.length == 0) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    if (this.shift.length == 0) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    if (this.date == null || this.date == '') {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    this.isFiltered = true;
    const reportBody = {
      classroomIdList: this.classroomIdList,
      shiftIdList: this.shift,
      date: this.date ? moment(this.date).format('YYYY-MM-DD') : null,
      notificationType: this.notificationType,
      category: this.profileType === 'Student' ? ReportCategory.STUDENT_LATE_ENTRY : ReportCategory.EMPLOYEE_LATE_ENTRY
    }
    if (this.profileType === 'Student') {
      this.getStudentLateEntryReport(reportBody);
    } else {
      this.getEmployeeLateEntryReport(reportBody)
    }
  }

  private getStudentLateEntryReport(reportBody) {
    this.spinner.show();
    this.messageService.getStudentLateEntryReport(reportBody).subscribe((list: MessageAttendance[]) => {
      this.spinner.hide();
      this.lateEntrylist = list;
      this.checkForMobiles();
      this.notificationTypeChanged();
    },
      error => {
        this.lateEntrylist = [];
        this.isNoTemplate = true;
        this.spinner.hide();
      });
  }

  private getEmployeeLateEntryReport(reportBody) {
    this.spinner.show();
    this.messageService.getEmployeeLateEntryReport(reportBody).subscribe((list: MessageAttendance[]) => {
      this.spinner.hide();
      this.lateEntrylist = list;
      this.checkForMobiles();
      this.notificationTypeChanged();
    },
      error => {
        this.lateEntrylist = [];
        this.isNoTemplate = true;
        this.spinner.hide();
      });
  }


  private checkForMobiles() {
    if (this.list?.length > 0) {
      for (const l of this.list) {
        if (l.mobileList?.length <= 0) {
          this.isAllMobileExist = false;
        }
      }
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  getTemplate(templateName: string) {
    const category = this.profileType === 'Student' ? ReportCategory.STUDENT_LATE_ENTRY : ReportCategory.EMPLOYEE_LATE_ENTRY;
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

  showDetails() {
    var list = this.list;
    if (this.reportType === "Late Entry Notification") {
      list = this.lateEntrylist;
    }
    const initialState = {
      basicList: list,
      loading: this.loading,
      profileType: this.profileType,
      reportType: this.reportType,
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
    let category = this.profileType === 'Student' ? ReportCategory.STUDENT_LATE_ENTRY : ReportCategory.EMPLOYEE_LATE_ENTRY;
    switch (this.reportType) {
      case 'Late Entry Notification': {
        this.submitted = true;
        if (this.templateId === null || this.templateId === '') {
          return;
        }
        if ((this.notificationType === 'SMS' || this.notificationType === 'PUSH_MOBILE') && this.messageBody === '') {
          return;
        }
        if (this.notificationType === 'EMAIL' && this.messageBody === '') {
          this.isMessageBody = true;
          return;
        } else {
          this.isMessageBody = false;
        }
        const reportBody = {
          classroomIdList: this.classroomIdList,
          shiftIdList: this.shift,
          date: this.date ? moment(this.date).format('YYYY-MM-DD') : null,
          notificationType: this.notificationType,
          category,
          templateName: this.templateName
        }
        this.spinner.show();
        this.messageService.sendAttendanceNotification(reportBody).subscribe((list: MessageAttendance[]) => {
          this.spinner.hide();
          this.toastr.success('Message sent successfully', 'Success');
          setTimeout(() => {
            window.location.reload();
          }, 500);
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