import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AttendanceService } from '@attendance-core';
import { Attendance, Shift } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig, DatepickerDateCustomClasses } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonConstant, DefaultDateOption, MessageService, RoleService } from 'projects/common/src/lib';
import { ProfileType } from 'projects/model/enum/ProfileType';
import { AutoCalculateAttendanceComponent } from '../auto-calculate-attendance/auto-calculate-attendance.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-student-attendance-summary',
  templateUrl: './student-attendance-summary.component.html',
  styleUrls: ['./student-attendance-summary.component.scss']
})
export class StudentAttendanceSummaryComponent implements OnInit {
  classroomId: any[] = [];
  list: any[] = [];
  loading: boolean;
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  isEdit: boolean = false;
  workingDays: any;
  scheduleModalRef: BsModalRef;
  categorylist: number[] = [];
  total: number;
  editing = {};

  constructor(
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private modalService: BsModalService
  ) {
    const now = new Date();
  }

  ngOnInit() { }

  filter() {
    if (!this.classroomId) {
      this.messageService.error(400, 'Please select classroom', 'Error');
      return;
    }
    this.spinner.show();
    const classroomId = this.classroomId[0]
    this.attendanceService.getStudentAttendanceSummary(classroomId).subscribe(
      (result) => {
        this.spinner.hide();
        this.list = result;
        if (this.list && this.list.length > 0) {
          this.workingDays = this.list[0].workingDays;
        }
      },
      (error) => {
        this.spinner.hide();
        this.list = [];
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  openInput() {
    this.isEdit = true;
    this.editing['-value'] = true;
  }

  updateValue(event, cell, rowIndex) {
    this.list[rowIndex][cell] = event.target.value;
    this.list[rowIndex]['isError'] = false;
    this.list = [...this.list];
  }

  save() {
    if (this.list && this.list.length > 0) {
      this.list.forEach(ele => {
        ele['workingDays'] = this.workingDays;
      });
    }
    this.spinner.show();
    this.attendanceService.saveAttendanceSummary(this.list).subscribe(res => {
      this.spinner.hide();
      if(res) {
        this.editing['-value'] = false;
        this.isEdit = false;
        // this.list = res;
        this.filter();
        this.messageService.success('Success', 'Student Attendance updated succesfully');
      }
    }, err=> {
      this.spinner.hide();
      this.messageService.error(err?.error?.status, err?.error?.message, 'Error');
    })
  }

  classroomChanged(item: number) {
    this.classroomId = [];
    this.classroomId.push(item);
  }

  autoCalculate() {
    const initialState = {
      classroomId: this.classroomId
    };
    this.scheduleModalRef = this.modalService.show(AutoCalculateAttendanceComponent, { initialState, class: "modal-md" });
    this.scheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.filter();
      }
    }, err => {
      console.log('err', err);
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
