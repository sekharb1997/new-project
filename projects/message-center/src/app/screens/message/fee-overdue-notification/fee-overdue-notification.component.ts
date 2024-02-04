import { Component, Input, OnInit } from "@angular/core";
import { MessageAttendance, NotificationType, ReportCategory, Shift, Template } from "models";
import { BsDatepickerConfig, DatepickerDateCustomClasses } from "ngx-bootstrap/datepicker";
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, DefaultDateOption, LookupService, RoleService } from "projects/common/src/public-api";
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
  selector: 'fee-overdue-notification',
  templateUrl: './fee-overdue-notification.component.html',
  styleUrls: ['./fee-overdue-notification.component.scss']
})
export class FeeOverDueNotificationComponent implements OnInit {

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
  classroomId: number;

  time;
  academicYears: string[] = [];
  academicYear: any;
  feeSummary = [];
  feeTerms = [];
  feeTermDetails = {};
  headIdList: number[];
  dueDate: any = new Date();
  feeYearTerms = {};
  feeYears: any = [];
  dueList: any[] = [];
  totalAmounts = {
    paidAmount: 0,
    finalAmount: 0,
    dueAmount: 0,
    concessionAmount: 0
  };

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
    private modalService: BsModalService,
    private lookupService: LookupService
  ) {
    this.notificationTypes = Object.keys(NotificationType)
      .map(label => ({ label, value: NotificationType[label] }));
  }

  ngOnInit(): void {
    if (this.profileType === 'Student') {
      this.getAcademicData();
    }
  }

  classroomChangedMultiple(event) {
    this.isFiltered = false;
  }

  onAcademicYearChange() {
    this.isFiltered = false;
    this.classroomId = null;
    if (this.classroomIdList && this.academicYear) {

    }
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

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  headChangedMultiple(event) {
    this.headIdList = event;
    this.isFiltered = false;
  }

  filter() {
    if(this.classroomIdList.length == 0) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    if(this.academicYear == null) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    if(this.headIdList.length == 0) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    if(this.dueDate == null) {
      this.toastr.error('Please select input filters to view the records.');
      return;
    }
    this.isFiltered = true;
    this.feeTermDetails = {};
    const body = {
      requestType: 'CLASSROOM_WISE_DUE_REPORT',
      dueDate: this.dueDate ? moment(this.dueDate).format('YYYY-MM-DD') : null,
      classroomIdList: this.classroomIdList,
      termIdList: this.headIdList,
      academicYear: this.academicYear
    };
    this.spinner.show();
    this.messageService.getYearWiseDueReport(body).subscribe((result: any[]) => {
      // this.dueList = result;
      if (result) {
        if (Array.isArray(result)) {
          const feeTerm = [];
          const feeYear = [];
          for (const student of result) {
            student.combinationArr = {};
            student.combinationArr[student?.student?.studentProfileId] = [];
            if (Array.isArray(student?.yearWisefeeItemList)) {
              for (const year of student?.yearWisefeeItemList) {
                feeYear.push(year?.academicYear);
                // student.feeTermDetails = {};
                student.totalDueAmount = 0;
                if (Array.isArray(year?.feeItemList)) {
                  this.feeYearTerms[year?.academicYear] = [];
                  for (const term of year?.feeItemList) {
                    this.feeYearTerms[year?.academicYear].push({
                      id: term?.feeTerm?.feeTermSetupId,
                      name: `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`,
                      amount: term?.dueAmount,
                      year: year?.academicYear,
                      studentProfileId: student?.student?.studentProfileId
                    });
                    if (term?.feeTerm?.feeTermSetupId) {
                      feeTerm.push(term?.feeTerm?.feeTermSetupId);
                    }
                    // student.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                    //   year: year?.academicYear,
                    //   dueAmount: term?.dueAmount
                    // }
                    // this.feeTermDetails[term?.feeTerm?.feeTermSetupId].dueAmount += term?.dueAmount;
                    student.totalDueAmount += term?.dueAmount;
                  }
                  student.combinationArr[student?.student?.studentProfileId].push({
                    year: year?.academicYear,
                    list: year?.feeItemList,
                    totalDueAmount: student.totalDueAmount,
                  });
                }
                this.totalAmounts.dueAmount += student.totalDueAmount;
              }
              this.feeYears = [... new Set(feeYear)];
            }
          }
          this.feeTerms = [... new Set(feeTerm)];
          this.feeSummary = result;
          this.notificationTypeChanged();
        }
      }
      this.loading = false;
      this.spinner.hide();
    },
      error => {
        this.dueList = [];
        this.spinner.hide();
      });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  getTemplate(templateName: string) {
    const category = ReportCategory.FEE_OVER_DUE_NOTICE;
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
          if(this.templates && this.templates.length == 1) {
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
    const initialState = {
      basicList: list,
      feeTerms: this.feeTerms,
      feeSummary: this.feeSummary,
      feeTermDetails: this.feeTermDetails,
      feeYearTerms: this.feeYearTerms,
      feeYears: this.feeYears,
      totalAmounts: this.totalAmounts,
      academicYear: this.academicYear,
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
    switch (this.reportType) {
      case 'Fee Over Due Notification': {
        this.submitted = true;
        if(this.templateId === null || this.templateId === '') {
          return;
        }
        if((this.notificationType === 'SMS' || this.notificationType === 'PUSH_MOBILE') && this.messageBody === '') {
          return;
        }
        if(this.notificationType === 'EMAIL' && this.messageBody === '') {
          this.isMessageBody = true;
          return;
        } else {
          this.isMessageBody = false;
        }

        let scheduledDateTime = null;
        if (this.scheduleMessage) {
          if (this.date && this.time) {
            scheduledDateTime = `${moment(this.date).format('YYYY-MM-DD')} ${this.time}.000`
          } else {
            return;
          }
        }
        const reportBody = {
          academicYear: this.academicYear,
          classroomIdList: this.classroomIdList,
          feeTermIdList: this.headIdList,
          notificationType: this.notificationType,
          dueDate: this.reportType === 'Fee Over Due Notification' ? this.dueDate ? moment(this.dueDate).format('YYYY-MM-DD') : null : null,
          scheduledDateTime,
          category: 'FEE_OVER_DUE_NOTICE'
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