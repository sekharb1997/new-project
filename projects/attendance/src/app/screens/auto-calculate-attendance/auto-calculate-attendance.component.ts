import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { AttendanceService } from '../../core/service';
import { ToastrService } from 'ngx-toastr';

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
    toDate: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),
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
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  save() {
    this.isFormSubmitted = true;
    if (this.scheduleForm.invalid) {
      return;
    }
    const formValue = this.scheduleForm.value;
    if (formValue['fromDate'] && formValue['fromDate'] != '') {
      formValue.fromDate = moment(formValue['fromDate']).format('YYYY-MM-DD');
    }
    if (formValue['toDate'] && formValue['toDate'] != '') {
      formValue.toDate = moment(formValue['toDate']).format('YYYY-MM-DD');
    }
    this.spinner.show();
    this.attendanceService.autoCalculateAttendance(formValue).subscribe((res) => {
      this.spinner.hide();
      this.messageService.success('Success', 'Attendance calculated succesfully');
      //this.toastr.success('Request has been submitted successfully.','Success');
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

  classroomChangeEvent(item: number) {
    this.scheduleForm.get("classroomId").setValue(item);
}

}
