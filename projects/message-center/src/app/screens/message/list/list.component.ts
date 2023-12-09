import { Component, OnInit, ViewChild } from "@angular/core";
import { MessageAttendance, MessageEmployee, NotificationType, Shift } from 'models';
import { RoleService} from 'projects/common/src/lib';
import { NgSelectComponent } from "@ng-select/ng-select";
import { BsModalRef } from "ngx-bootstrap/modal";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class MessageListComponent implements OnInit {
    @ViewChild(NgSelectComponent) ngSelectComponent: NgSelectComponent;
    notificationType = '';
    reportType = '';

    showDetailsModalRef: BsModalRef;
    textsToDisplay = [];
    templates = [];
    templateName = '';
    textToDisplay = '';
    isFiltered = false;
    template = null;
    templateId:any = null;
    subject = null;

    /** Start : Absent/Late entry report */
    profileType = 'Student';
    classroomIdList: number[] = [];
    shifts: Shift[] = [];
    shift: Shift[];
    date: any = new Date();
    list: MessageAttendance[];
    /** End : Absent/Late entry report */
   
    /** Start : General Notification */
    recipientList: string[] = [];
    scheduleMessage = false;
    time;
    messageBody = '';
    empdepartments: string[];
    empdepartment: string[] = null;
    /** End : General Notification */

    /** Start : Employee Notification */
    departments: string[];
    department: string[] = null;
    employeeList: MessageEmployee[];
    selectedEmployee: MessageEmployee[] = [];
    /** End : Employee Notification */

    /** Start : Student Notification */
    students: any[];
    boardingTypeList: string[];
    boardingType: string[];
    selectedStudent: any[] = [];
    search: { [key: string]: any } = {
        size: 100,
        page: 0
    };
    total: number;
    /** End : Student Notification */

    /** Start : Due/Overdue Notification */
    headIdList: number[];
    dueDate: any = new Date();
    reminderDate: any;
    dueList: any[] = [];
    /** End : Due/Overdue Notification */

    /** Start : Marks Notification */
    classroomId: number;
    examinationId: number;
    testId: number;
    /** End : Marks Notification */
    
    maxDate: Date;
    minDate: Date = new Date();
    dltTemplateId = '';
    body = '';
    academicYears: string[] = [];
    academicYear: any;
    feeSummary = [];
    feeTerms = [];
    feeTermDetails = {};
    isMessageBody = false;
    isSubject = false;
    isDltTemplate = false;
    isMobileNumber = false;
    notificationTypes: { label: string; value: any }[];
    lateEntrylist = [];
    variables: string[] = ['{#var#}'];
    exams =[];
    examId:any;
    feeYearTerms = {};
    feeYears: any = [];
    day: any;

    selectedCategory: any = {};
    studentCategory = [{
        id: 'Absent Notification', name: 'Absent Notification', security : 'SEND_STUDENT_ABSENT_REPORT'
    },
    {
        id: 'Late Entry Notification', name: 'Late Entry Notification', security : 'SEND_STUDENT_LATE_ENTRY_REPORT'
    },
    {
        id: 'Fee Reminder Notification', name: 'Fee Reminder Notification', security : 'SEND_STUDENT_FEE_DUE_REMINDER'
    },
    {
        id: 'Fee Over Due Notification', name: 'Fee Over Due Notification', security : 'SEND_STUDENT_FEE_OVERDUE_REPORT'
    },
    {
        id: 'Marks Report', name: 'Marks Report', security : 'SEND_STUDENT_MARKS_REPORT'
    },
    {
        id: 'Single Holiday Notification', name: 'Single Holiday Notification', security : 'SEND_STUDENT_HOLIDAY_NOTIFICATION'
    },
    {
        id: 'Multiple Holiday Notification', name: 'Multiple Holiday Notification', security : 'SEND_STUDENT_HOLIDAY_NOTIFICATION'
    },
    {
        id: 'General Notification', name: 'General Notification', security : 'SEND_STUDENT_GENERAL_NOTIFICATION'
    }];
    employeeCategory = [{
        id: 'Absent Notification', name: 'Absent Notification', security : 'SEND_EMPLOYEE_ABSENT_REPORT'
    },
    {
        id: 'Late Entry Notification', name: 'Late Entry Notification', security : 'SEND_EMPLOYEE_LATE_ENTRY_REPORT'
    },
    {
        id: 'Single Holiday Notification', name: 'Single Holiday Notification', security : 'SEND_EMPLOYEE_HOLIDAY_NOTIFICATION'
    },
    {
        id: 'Multiple Holiday Notification', name: 'Multiple Holiday Notification', security : 'SEND_EMPLOYEE_HOLIDAY_NOTIFICATION'
    },
    {
        id: 'General Notification', name: 'General Notification', security : 'SEND_EMPLOYEE_GENERAL_NOTIFICATION'
    }];
    enquiryCategory = [{
        id: 'Followup Notication', name: 'Followup Notification', security : 'SEND_ENQUIRY_FOLLOWUP_NOTIFICATION'
    },
    {
        id: 'General Notification', name: 'General Notification', security : 'SEND_ENQUIRY_GENERAL_NOTIFICATION'
    }];
    otherCategory = [{
        id: 'General Notification', name: 'General Notification', security : 'SEND_GENERAL_NOTIFICATION'
    }];

    constructor(
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.maxDate = new Date();
        this.notificationTypes = Object.keys(NotificationType)
            .map(label => ({ label, value: NotificationType[label] }));
        this.textsToDisplay = [
            { id: 'Late Entry Notification', name: 'View Late Entries' },
            { id: 'Absent Notification', name: 'View Absentees' },
            { id: 'Fee Reminder Notification', name: 'View Due Details' },
            { id: 'Fee Over Due Notification', name: 'View Over Due Details' }
        ];
        this.onProfileClick('Student');
    }

    onProfileClick(profile) {
        this.profileType = profile;
        this.reportType = '';
        this.selectedCategory = {};

        if (this.profileType === 'Other') {
            this.reportType = 'General Notification';
        }
        if (this.reportType === 'General Notification' || this.reportType === 'Single Holiday Notification' || this.reportType === 'Multiple Holiday Notification') {
            this.dltTemplateId = '';
            this.messageBody = '';
            this.recipientList = [];
        }
        this.clearFilter();
    }

    selectNotificationCategory(item) {
        debugger;
        this.selectedCategory = item;
        this.reportType = item.name;
        this.clearFilter();
        if (this.reportType === 'General Notification' || this.reportType === 'Single Holiday Notification' || this.reportType === 'Multiple Holiday Notification') {
            this.dltTemplateId = '';
            this.messageBody = '';
            this.recipientList = [];
        }
        this.textToDisplay = this.textsToDisplay.filter(text => text.id === this.reportType).map(text => text.name)[0];
    }

    clearFilter() {
        this.lateEntrylist =[];
        this.feeSummary = [];
        this.templateName = '';
        this.template = null;
        this.templates = [];
        this.templateId = null;
        this.notificationType = '';
        this.empdepartment = [];
        this.shift = [];
        this.academicYear = null;
        this.testId = null;
        this.list = [];
        this.employeeList = [];
        this.department = null;
        this.selectedEmployee = [];
        this.scheduleMessage = false;
        this.date = new Date();
        this.time = null;
        this.students = [];
        this.selectedStudent = [];
        this.isFiltered = false;
        this.boardingType = [];
        this.dueDate = new Date();
        this.reminderDate = null;
        this.headIdList = [];
        this.day = null;
        this.classroomIdList = [];
        this.empdepartments = [];
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

}
