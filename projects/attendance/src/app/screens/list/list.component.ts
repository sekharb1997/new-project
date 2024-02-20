import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AttendanceService } from '@attendance-core';
import { Attendance, Shift } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig, DatepickerDateCustomClasses } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DefaultDateOption, MessageService, RoleService } from 'projects/common/src/lib';
import { ProfileType } from 'projects/model/enum/ProfileType';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {

  list: Attendance[] = [];
  loading: boolean;
  selectedProfileType: any = null;
  attendanceEditable: boolean = false;
  attendanceSave = {
    save: "Attendance has been saved",
    updated: "Attendance has been updated"
  }

  attendanceSaveTxt = "";

  group = new FormGroup({
    profileType: new FormControl(''),
    classroomId: new FormControl(null),
    shift: new FormControl(null),
    date: new FormControl(new Date())
  });
  shifts: Shift[] = [];
  profileTypeOptions: any[] = [];
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  statusBulk: string = '';
  dateCustomClasses: DatepickerDateCustomClasses[];

  constructor(
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private toastr: ToastrService
  ) {
    const now = new Date();
    this.dateCustomClasses = [
      { date: now, classes: ['today-date'] },
    ];
  }

  ngOnInit() { }

  filter() {
    const event = this.group.value;
    const date = moment(event?.date).format('YYYY-MM-DD');
    if (!date) {
      return;
    }
    if (event?.profileType === ProfileType.Student) {
      this.selectedProfileType = 'record-student-attendance';
      if (!event?.classroomId || !event?.shift) {
        return;
      } else {
        this.getStudentsAttendance(event?.shift, event?.classroomId, date);
      }
    } else if (event?.profileType === ProfileType.Employee) {
      this.selectedProfileType = 'record-employee-attendance';
      if (!event?.shift) {
        return;
      } else {
        this.getEmployeesAttendance(event?.shift, date);
      }
    }
  }

  private getStudentsAttendance(shiftId: number, classroomId: number, date: string) {
    this.startLoading();
    this.attendanceService.getStudentsAttendance(shiftId, classroomId, date).subscribe(
      (result: Attendance[]) => {
        this.handleResponse(result);
        this.statusBulk = '';
        this.endLoading();
      },
      (error) => {
        this.list = [];
        this.endLoading();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  private getEmployeesAttendance(shiftId: number, date: string) {
    this.startLoading();
    this.attendanceService.getEmployeesAttendance(shiftId, date).subscribe(
      (result: Attendance[]) => {
        this.handleResponse(result);
        this.statusBulk = '';
        this.endLoading();
      },
      (error) => {
        this.list = [];
        this.endLoading();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  private startLoading() {
    this.loading = true;
    this.spinner.show();
  }

  private endLoading() {
    this.loading = false;
    this.spinner.hide();
  }

  private handleResponse(result: Attendance[]) {
    this.makeDisabled();
    this.list = result.map(r => {
      r.isLateEntry = r.lateEntryFlag === 'Y';
      return r;
    });
  }

  makeEditable() {
    this.attendanceEditable = true;
  }

  makeDisabled() {
    this.attendanceEditable = false;
    this.statusBulk = '';
  }

  updateStatus(row, attendanceFlag) {
    if (this.attendanceEditable) {
      if (row.attendanceInd) {
        this.attendanceSaveTxt = this.attendanceSave.updated;
      } else {
        this.attendanceSaveTxt = this.attendanceSave.save;
      }
      row.attendanceInd = attendanceFlag;
      if(attendanceFlag !== 'P') {
        row.isLateEntry = false;
      }
    }
  }

  updateStatusBulk() {
    if (Array.isArray(this.list)) {
      for (const li of this.list) {
        this.updateStatus(li, this.statusBulk);
      }
    }
  }

  saveAllAttendance() {

    this.spinner.show();
    this.list.map(d => {
      d.lateEntryFlag = d.isLateEntry ? 'Y' : 'N';
      return d;
    })
    this.attendanceService.recordAttendance(this.selectedProfileType, this.list).subscribe((attendance: Attendance[]) => {
      this.makeDisabled();
      this.spinner.hide();
      this.statusBulk = '';
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  profileTypeChanged() {
    this.group.get('shift').setValue(null);
    this.group.get('date').setValue(null);
    this.group.get('classroomId').setValue(null);
    if (this.group.value.profileType === ProfileType.Employee) {
      this.getShifts();
    }
  }

  classroomChanged(item: number) {
    this.group.get('shift').setValue(null);
    this.group.get('date').setValue(null);
    this.group.patchValue({ classroomId: item });
    this.getShifts();
  }

  shiftChange(){
    this.group.get('date').setValue(new Date());
  }

  private getShifts() {
    this.attendanceService.getShifts(this.group.value.profileType, this.group.value.classroomId).subscribe((shifts: Shift[]) => {
      this.handleShiftResponse(shifts);
    },
      error => {
        this.handleShiftResponse([]);
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private handleShiftResponse(shifts: Shift[]) {
    this.shifts = shifts;
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
