import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ExamScheduleList } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { DefaultDateOption, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { CopyExamSchedulePopupComponent } from '../../copy-exam-schedule-popup/copy-exam-schedule-popup.component';

@Component({
  selector: 'app-create-schedule',
  templateUrl: './create-schedule.component.html',
  styleUrls: ['./create-schedule.component.scss']
})
export class CreateScheduleComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  schedule: any;
  examId: number;
  testId: number;
  classroomId: number;

  scheduleForm: FormGroup;
  isFormSubmitted: boolean;
  error: string;
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  predictedSchedules: any = [];
  step1: boolean = true;
  step2: boolean = false;
  copyExamScheduleModalRef: BsModalRef;

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService) { }

  ngOnInit(): void {
    this.initializeSchedue();
  }

  private initializeSchedue() {
    this.scheduleForm = new FormGroup({
      id: new FormControl(null),
      examId: new FormControl(this.examId),
      testId: new FormControl(this.testId),
      classroomId: new FormControl(this.classroomId),
      startDate: new FormControl(''),
      startTime: new FormControl('', [Validators.pattern('([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]')]),
      duration: new FormControl('')
    });
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  nextSchedule() {
    this.isFormSubmitted = true;
    if (this.scheduleForm.invalid) {
      return;
    }
    this.step1 = false;
    this.step2 = true;
    if (this.examId) {
      this.spinner.show();
      this.examinationService.getPredictedScheduleByExamId(this.examId).subscribe(res => {
        console.log(res);
        this.spinner.hide();
        this.predictedSchedules = res;
      }, error => {
        this.predictedSchedules = [];
        this.spinner.hide();
      });
    } else {
      this.predictedSchedules = [];
    }
  }

  copyExamSchedule() {
    const initialState = {
      examId: this.examId
    };
    this.copyExamScheduleModalRef = this.modalService.show(CopyExamSchedulePopupComponent, { initialState, class: "modal-lg" });
    this.copyExamScheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.close();
      }
    });
  }

  deleteSchedule(schedule) {
    this.spinner.show();
    //
  }

  save(modal: any) {
    this.isFormSubmitted = true;
    if (this.scheduleForm.invalid) {
      return;
    }
    const formValue = this.scheduleForm.value;
    this.spinner.show();
    this.createSchedule(formValue, modal);
  }

  private createSchedule(formValue, modal: any) {
    this.examinationService.createSchedule(formValue).subscribe((schedule: ExamScheduleList) => {
      this.spinner.hide();
      modal.fire();
    },
      error => {
        this.spinner.hide();
        if (error.status === 406) {
          this.onClose.next(false);
          this.close();
          this.handleError(error);
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        } else {
          this.handleError(error);
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        }
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
