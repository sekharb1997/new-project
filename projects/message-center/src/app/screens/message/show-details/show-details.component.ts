import {Component, Input, OnInit} from '@angular/core';
import {ProfileType} from "../../../../../../model/enum/ProfileType";
import { SelectionType } from '@swimlane/ngx-datatable';
import {MessageEmployee} from "models";
import { BsModalRef } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-show-details',
  templateUrl: './show-details.component.html',
  styleUrls: ['./show-details.component.scss']
})
export class ShowDetailsComponent implements OnInit {

    @Input() profileType = '';
    @Input() reportType = '';
    @Input() loading = false;
    @Input() basicList = [];
    @Input() feeSummary = [];
    @Input() feeTerms = [];
    @Input() feeTermDetails = [];
    @Input() students = [];
    @Input() isAllMobileExist;
    @Input() selectedStudent;
    @Input() employeeList = [];
    @Input() selectedEmployee: MessageEmployee[];
    @Input() classroomIdList;
    @Input() academicYear;
    @Input() feeYearTerms;
    @Input() feeYears;
    @Input() totalAmounts;
    SelectionType = SelectionType;
    studentProps: {propNames: string[], displayText: string}[] = [];
    employeeProps: {propNames: string[], displayText: string}[] = [];
    profileWiseProps: {propNames: string[], displayText: string}[] = [];
    title: String;

    constructor(private bsModalRef: BsModalRef) { }

    ngOnInit(): void {
        this.getTitle();
        this.studentProps = [ {propNames: ['rollNbr'], displayText: 'Roll No'},
            {propNames: ['firstName'], displayText: 'Student Name'},
            {propNames: ['classroom', 'courseName'], displayText: 'Class'},
            {propNames: ['classroom', 'classroomName'], displayText: 'Section'}];

        this.employeeProps = [ {propNames: ['employeeId'], displayText: 'Employee Id'},
            {propNames: ['firstName'], displayText: 'Employee Name'},
            {propNames: ['department'], displayText: 'Department'}];

        if (this.profileType === ProfileType.Student) {
            this.profileWiseProps = this.studentProps;
        } else {
            this.profileWiseProps = this.employeeProps;
        }
    }

    onSelectStudent({ selected }) {
        this.selectedStudent = selected;
    }

    onSelect({ selected }) {
        this.selectedEmployee = selected;
    }

    downloadStudents() {
        // TODO
    }

    close() {
        this.bsModalRef.hide();
    }

    getTitle()
    {
        if(this.reportType === "Absent Notification")
        {
            this.title = this.profileType+" "+"Absentees List";
        }
        if(this.reportType === "Late Entry Notification")
        {
            this.title = this.profileType+" "+"Late Entries List";
        }
        if(this.reportType === "Fee Reminder Notification")
        {
            this.title = "Student Fee Dues";
        }
        if(this.reportType === "Fee Over Due Notification")
        {
            this.title = "Student Fee Dues";
        }
    }
}
