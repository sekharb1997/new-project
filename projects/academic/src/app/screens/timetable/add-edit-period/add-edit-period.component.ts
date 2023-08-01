import { AssessmentService, TimetableService } from '@academic-core';
import { Component, OnInit } from '@angular/core';
import { AcademicTimeTableList } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-edit-period',
  templateUrl: './add-edit-period.component.html',
  styleUrls: ['./add-edit-period.component.scss']
})
export class AddEditPeriodComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  weekDay: string;
  classroomId: number;
  periodNumbers: number[] = [];
  isFormSubmitted: boolean;
  cacheTimetable: AcademicTimeTableList[];
  timetable: any = {};
  subjectsList: any[] = [];
  mapping = {};
  period: number;
  selectedSubjectId;
  selectedEmployeeProfileId;
  timing;
  timeTableId;

  constructor(
    private timetableService: TimetableService,
    private assessmentService: AssessmentService,
    private bsModalRef: BsModalRef,
    private spinner: NgxSpinnerService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.getSubjects();
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  getOccupancyDetails() {
    this.spinner.show();
    const params = {
      classroomId: this.classroomId,
      weekDay: this.weekDay
    }
    this.timetableService.getOccupancy(params).subscribe(
      (res: AcademicTimeTableList[]) => {
        if (res) {
          this.cacheTimetable = res;
          this.handleTimetable();
        }
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
      }
    );
  }

  private handleTimetable() {
    const timetable = JSON.parse(JSON.stringify(this.cacheTimetable));
    this.mapping = {};
    if (timetable && timetable.length > 0) {
      for (const tt of timetable) {
        if (tt && tt.employee && tt.employee.employeeProfileId) {
          if (!this.mapping[tt.employee.employeeProfileId]) {
            this.mapping[tt.employee.employeeProfileId] = {}
          }
          if (tt && tt.periodwiseTimetableList && tt.periodwiseTimetableList.length > 0) {
            for (const pttl of tt.periodwiseTimetableList) {
              if (pttl && pttl.timetable && pttl.timetable.length > 0) {
                for (const t of pttl.timetable) {
                  if (t.subjectId) {
                    if (!this.mapping[tt.employee.employeeProfileId][t.subjectId]) {
                      this.mapping[tt.employee.employeeProfileId][t.subjectId] = {};
                    }
                    this.mapping[tt.employee.employeeProfileId][t.subjectId][pttl.periodNumber] = t;
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.classroomId,
      showTeacher: true
    };
    this.assessmentService.getSubjectsByClassroomId(data).subscribe((res: any[]) => {
      this.subjectsList = res;
      this.getOccupancyDetails();
    });
  }

  addTimetable() {
    this.spinner.show();
    const body = {
      classroom: {
        classroomId: this.classroomId
      },
      weekDay: this.weekDay,
      periodNumber: this.period,
      subjectId: this.selectedSubjectId,
      startTime: this.timing[this.period].startTime,
      endTime: this.timing[this.period].endTime,
      teacher: {
        employeeProfileId: this.selectedEmployeeProfileId
      }
    }
    this.timetableService.addTimetable(body).subscribe(
      (res: any[]) => {
        if (res) {
          this.saveClose();
        }
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      }
    );
  }

  updateTimetable() {
    this.spinner.show();
    const body = {
      classroom: {
        classroomId: this.classroomId
      },
      weekDay: this.weekDay,
      periodNumber: this.period,
      subjectId: this.selectedSubjectId,
      startTime: this.timing[this.period].startTime,
      endTime: this.timing[this.period].endTime,
      teacher: {
        employeeProfileId: this.selectedEmployeeProfileId
      },
      timeTableId: this.timeTableId
    }
    this.timetableService.updateTimetable(body).subscribe(
      (res: any[]) => {
        if (res) {
          this.saveClose();
        }
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      }
    );
  }

  addUpdateTimesheet() {
    if (!this.classroomId || !this.weekDay || !this.period || !this.selectedSubjectId || !this.selectedEmployeeProfileId) {
      return;
    }
    if (this.timeTableId) {
      this.updateTimetable();
    } else {
      this.addTimetable();
    }
  }

  selectPeriod(subjectId, employeeProfileId) {
    if (this.mapping && this.mapping[employeeProfileId] && this.mapping[employeeProfileId][subjectId] && this.mapping[employeeProfileId][subjectId][this.period] && this.mapping[employeeProfileId][subjectId][this.period].classroom) {
      const oldClassroom = this.mapping[employeeProfileId][subjectId][this.period].classroom;
      Swal.fire({
        title: `This teacher is already mapped to ${oldClassroom?.courseName} - ${oldClassroom?.classroomName} for the period ${this.period}`,
        text: "Would you like to add this teacher to selected classroom?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.selectedSubjectId = subjectId;
          this.selectedEmployeeProfileId = employeeProfileId;
        }
      });
    } else {
      this.selectedSubjectId = subjectId;
      this.selectedEmployeeProfileId = employeeProfileId;
    }
  }

}
