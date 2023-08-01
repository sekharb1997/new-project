import { TimetableService } from '@academic-core';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AcademicTimeTableList, Weekday } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-teacher-occupancy',
  templateUrl: './teacher-occupancy.component.html',
  styleUrls: ['./teacher-occupancy.component.scss']
})
export class TeacherOccupancyComponent implements OnInit {

  cacheTimetable;
  weekdays = [
    Weekday.MONDAY,
    Weekday.TUESDAY,
    Weekday.WEDNESDAY,
    Weekday.THURSDAY,
    Weekday.FRIDAY,
    Weekday.SATURDAY,
    Weekday.SUNDAY
  ];
  weekday;
  timetable = {};
  timing = {};
  employees = {};
  subjectWiseColor = {};
  employeeIds = [];
  periods = [];

  constructor(
    private timtableService: TimetableService,
    private spinner: NgxSpinnerService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      if (params) {
        // this.classroomId = params.classroomId;
        this.weekday = params.weekDay;
        this.filter();
      }
    });
  }

  filter() {
    // if (!this.classroomId || !this.weekday) {
    //   return;
    // }
    this.spinner.show();
    const params = {
      // classroomId: this.classroomId,
      weekDay: this.weekday
    }
    this.timtableService.getOccupancy(params).subscribe(
      (res: AcademicTimeTableList[]) => {
        if (res) {
          this.cacheTimetable = res;
          this.handleTimetable();
        }
        this.spinner.hide();
      },
      (error) => {
        this.cacheTimetable = [];
        this.handleTimetable();
        this.spinner.hide();
      }
    );
  }

  private handleTimetable() {
    this.timetable = {};
    this.periods = [];
    this.employeeIds = [];
    this.employees = {};
    this.timing = {};
    const subjectIds = [];
    const timetable: AcademicTimeTableList[] = JSON.parse(JSON.stringify(this.cacheTimetable));
    if (timetable && timetable.length > 0) {
      for (const t of timetable) {
        if (t.periodwiseTimetableList && t.periodwiseTimetableList.length > 0) {
          for (const tt of t.periodwiseTimetableList) {
            if (tt.periodNumber) {
              if(!this.timetable[tt.periodNumber]) {
                this.timetable[tt.periodNumber] = {};
              }
              if (tt.timetable && tt.timetable.length > 0) {
                this.timing[tt.periodNumber] = {
                  startTime: tt.timetable[0].startTime,
                  endTime: tt.timetable[0].endTime,
                }
                for (const ttable of tt.timetable) {
                  subjectIds.push(ttable.subjectId);
                  if (ttable && ttable.teacher && ttable.teacher.employeeProfileId) {
                    this.employees[t['employee'].employeeProfileId] = t['employee'].fullName;
                    if (!this.timetable[tt.periodNumber][ttable.teacher.employeeProfileId]) {
                      this.timetable[tt.periodNumber][ttable.teacher.employeeProfileId] = [];
                    }
                    this.timetable[tt.periodNumber][ttable.teacher.employeeProfileId].push(ttable);
                  }
                }
              }
            }
          }
        }
      }
    }
    this.employeeIds = Object.keys(this.employees);
    this.periods = Object.keys(this.timing);
    const uniqueSubjectIds = [...new Set(subjectIds)];
    this.subjectWiseColor = {};
    for (let i = 0; i < uniqueSubjectIds.length; i += 1) {
      this.subjectWiseColor[uniqueSubjectIds[i]] = `tt-cell-${i + 1}`
    }
  }

  // classroomChangeEvent(item: number) {
  //   this.classroomId = item;
  // }

}
