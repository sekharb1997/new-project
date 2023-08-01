import { Component, OnInit } from '@angular/core';
import { AcademicTimetable, AcademicTimeTableList, Timetable, Weekday } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { TimetableService } from '../../core/service';
import { AddEditPeriodComponent } from './add-edit-period/add-edit-period.component';
import { AddNewPeriodComponent } from './add-new-period/add-new-period.component';

@Component({
  selector: 'app-timetable',
  templateUrl: './timetable.component.html',
  styleUrls: ['./timetable.component.scss']
})
export class TimetableComponent implements OnInit {

  classroomId: number;
  cacheTimetable: AcademicTimeTableList[];
  timetable: any = {};
  periodNumbers: number[] = [];
  timing = {};
  weekday = {
    SUNDAY: 'SUNDAY',
    MONDAY: 'MONDAY',
    TUESDAY: 'TUESDAY',
    WEDNESDAY: 'WEDNESDAY',
    THURSDAY: 'THURSDAY',
    FRIDAY: 'FRIDAY',
    SATURDAY: 'SATURDAY'
  };
  addPeriodModalRef: BsModalRef;
  updatePeriodModalRef: BsModalRef;
  subjectWiseColor = {};
  editable: boolean = false;

  constructor(
    private timtableService: TimetableService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void { }

  filter() {
    this.getTimeTableByClassroomId();
  }

  getTimeTableByClassroomId() {
    if (!this.classroomId) {
      return;
    }
    this.spinner.show();
    const params = {
      classroomId: this.classroomId,

    }
    this.timtableService.get(params).subscribe(
      (res: AcademicTimeTableList[]) => {
        if (res) {
          this.cacheTimetable = res;
          this.handleTimetable();
        }
        this.spinner.hide();
      },
      (error) => {
        this.cacheTimetable = [{
          weekday: this.weekday.MONDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.TUESDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.WEDNESDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.THURSDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.FRIDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.SATURDAY,
          periodwiseTimetableList: []
        }, {
          weekday: this.weekday.SUNDAY,
          periodwiseTimetableList: []
        }];
        this.handleTimetable();
        this.spinner.hide();
      }
    );
  }

  private handleTimetable() {
    this.timetable = {};
    const subjectIds = [];
    const periodNumer = [];
    const timetable: AcademicTimeTableList[] = JSON.parse(JSON.stringify(this.cacheTimetable));
    if (timetable && timetable.length > 0) {
      for (const t of timetable) {
        if (t.weekday) {
          this.timetable[t.weekday] = {};
          if (t.periodwiseTimetableList && t.periodwiseTimetableList.length > 0) {
            for (const tt of t.periodwiseTimetableList) {
              if (tt.periodNumber) {
                this.timetable[t.weekday][tt.periodNumber] = [];
                if (tt.timetable && tt.timetable.length > 0) {
                  periodNumer.push(tt.periodNumber);
                  this.timetable[t.weekday][tt.periodNumber] = tt.timetable;
                  this.timing[tt.periodNumber] = {
                    startTime: tt.timetable[0].startTime,
                    endTime: tt.timetable[0].endTime,
                  }
                  for (const ttable of tt.timetable) {
                    subjectIds.push(ttable.subjectId);
                  }
                }
              }
            }
          }
        }
      }
    }
    const uniqueSubjectIds = [...new Set(subjectIds)];
    this.subjectWiseColor = {};
    for (let i = 0; i < uniqueSubjectIds.length; i += 1) {
      this.subjectWiseColor[uniqueSubjectIds[i]] = `tt-cell-${i + 1}`
    }
    this.periodNumbers = [...new Set(periodNumer)];
  }

  addNewPeriodRow() {
    if (!this.editable) {
      return;
    }
    const initialState = {
      periodNumber: this.periodNumbers.length + 1
    }
    this.addPeriodModalRef = this.modalService.show(AddNewPeriodComponent, { initialState, class: "modal-lg" });
    this.addPeriodModalRef.content.onClose.subscribe(result => {
      if (result) {
        const timetable = JSON.parse(JSON.stringify(this.timetable));
        for (const property in timetable) {
          for (const periodNumber in timetable[property]) {
            if (periodNumber == result.periodNumber) {
              return;
            }
          }
          timetable[property][result.periodNumber] = {};
        }
        this.timetable = timetable;
        this.periodNumbers.push(result.periodNumber);
        this.timing[result.periodNumber] = {
          startTime: result.startTime,
          endTime: result.endTime,
        }
      }
    });
  }

  addNewPeriodRowFromBottom() {
    // if (!this.editable) {
    //   return;
    // }
    const initialState = {
      periodNumber: this.periodNumbers.length + 1
    }
    this.addPeriodModalRef = this.modalService.show(AddNewPeriodComponent, { initialState, class: "modal-lg" });
    this.addPeriodModalRef.content.onClose.subscribe(result => {
      if (result) {
        const timetable = JSON.parse(JSON.stringify(this.timetable));
        for (const property in timetable) {
          for (const periodNumber in timetable[property]) {
            if (periodNumber == result.periodNumber) {
              return;
            }
          }
          timetable[property][result.periodNumber] = {};
        }
        this.timetable = timetable;
        this.periodNumbers.push(result.periodNumber);
        this.timing[result.periodNumber] = {
          startTime: result.startTime,
          endTime: result.endTime,
        }
      }
    });
  }

  addPeriod(weekDay, period) {
    if (!this.editable) {
      return;
    }
    const initialState = {
      weekDay,
      classroomId: this.classroomId,
      periodNumbers: this.periodNumbers,
      timing: this.timing,
      period
    }
    this.updatePeriodModalRef = this.modalService.show(AddEditPeriodComponent, { initialState, class: "modal-lg" });
    this.updatePeriodModalRef.content.onClose.subscribe(result => {
      this.getTimeTableByClassroomId();
    });
  }

  updatePeriod(weekDay, timeTable: AcademicTimetable, period) {
    if (!this.editable) {
      return;
    }
    const initialState = {
      weekDay,
      classroomId: this.classroomId,
      periodNumbers: this.periodNumbers,
      timing: this.timing,
      timeTableId: timeTable.timeTableId,
      period,
      selectedSubjectId: timeTable.subjectId,
      selectedEmployeeProfileId: timeTable.teacher.employeeProfileId
    }
    this.updatePeriodModalRef = this.modalService.show(AddEditPeriodComponent, { initialState, class: "modal-lg" });
    this.updatePeriodModalRef.content.onClose.subscribe(result => {
      this.getTimeTableByClassroomId();
    });
  }

  deleteTimetable(timetable) {
    if (!this.editable) {
      return;
    }
    if (timetable && timetable.timeTableId) {
      Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          const params = {
            timetableId: timetable.timeTableId
          }
          this.spinner.show();
          this.timtableService.removeByParams(params).subscribe(
            (res: any[]) => {
              this.filter();
              this.spinner.hide();
            },
            (error) => {
              this.spinner.hide();
              this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            }
          );
        }
      })
    }
  }

  makeEditable() {
    this.editable = true;
  }

  cancel() {
    this.editable = false;
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
