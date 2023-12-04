import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ExamSchedule, Test } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { DefaultDateOption, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { AttendanceService } from '../../core/service';

@Component({
  selector: 'app-auto-calculate-attendance',
  templateUrl: './auto-calculate-attendance.component.html',
  styleUrls: ['./auto-calculate-attendance.component.scss']
})
export class AutoCalculateAttendanceComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  classroomIdList: any;
  scheduleForm = new FormGroup({
    fromDate: new FormControl(null, Validators.required),
    toDate: new FormControl(null, Validators.required)
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService) { }

  ngOnInit(): void {
  }

  classroomChangedMultiple(item) {
    this.classroomIdList = item;
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  save(modal: any) {
    this.isFormSubmitted = true;
    if (this.scheduleForm.invalid) {
      return;
    }
    const formValue = this.scheduleForm.value;
    if (formValue['fromDate'] && formValue['fromDate'] != '') {
      formValue.date = moment(formValue['fromDate']).format('YYYY-MM-DD');
    }
    if (formValue['toDate'] && formValue['toDate'] != '') {
      formValue.date = moment(formValue['toDate']).format('YYYY-MM-DD');
    }
    this.spinner.show();
    this.attendanceService.autoCalculateAttendance(formValue, this.classroomIdList).subscribe((res) => {
      this.spinner.hide();
      this.messageService.success('Success', 'Attendance calculated succesfully');
      modal.fire();
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
