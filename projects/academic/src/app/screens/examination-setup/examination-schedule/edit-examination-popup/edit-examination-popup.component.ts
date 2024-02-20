import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ExamSchedule, Test } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { DefaultDateOption, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'edit-examination-popup',
  templateUrl: './edit-examination-popup.component.html',
  styleUrls: ['./edit-examination-popup.component.scss']
})
export class EditExaminationPopupComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  schedule: ExamSchedule;

  scheduleForm = new FormGroup({
    id: new FormControl(null, Validators.required),
    subjectId: new FormControl(null, Validators.required),
    subjectName: new FormControl({ value: null, disabled: true }, Validators.required),
    date: new FormControl(null, Validators.required),
    startTime: new FormControl(null, [Validators.required, Validators.pattern('([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]')]),
    endTime: new FormControl(null, Validators.required),
    duration: new FormControl(null, Validators.required)
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.initializeExam();
  }

  private initializeExam() {
    const schedule = Object.assign(this.schedule, {});
    if (schedule.date) {
      schedule.date = moment(schedule.date).format('DD-MMM-YYYY')
    }
    this.scheduleForm.patchValue(schedule);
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
    const formValue: ExamSchedule = this.scheduleForm.value;
    this.updateExam(formValue);
  }

  private updateExam(formValue: ExamSchedule) {
    if (this.scheduleForm.value['date'] && this.scheduleForm.value['date'] != '') {
      formValue.date = moment(formValue.date).format('YYYY-MM-DD');
    }
    this.spinner.show();
    this.examinationService.updateExaminationSchedule(formValue).subscribe((exam: ExamSchedule) => {
      this.spinner.hide();
      
      this.toastr.success(`Examination schedule has been updated successfully.`, 'Success');
    },
      error => {
        // if (error.status === 400) {
        //   this.error = 'Enter valid start time';
        // } else {
          this.handleError(error);
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        // }
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
