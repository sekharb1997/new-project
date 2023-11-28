import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, FormArray } from '@angular/forms';
import { ExamScheduleList } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { DefaultDateOption, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { CopyExamSchedulePopupComponent } from '../../copy-exam-schedule-popup/copy-exam-schedule-popup.component';
import * as moment from 'moment';
import Swal from 'sweetalert2';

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
  holidays: any = [];

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef) { }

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
      duration: new FormControl(''),
      subjectShedule: new FormArray([])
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
      const params = {
        examId: this.examId,
        testId: this.testId,
        classroomId: this.classroomId,
        startDate: this.scheduleForm.value['startDate'] ? moment(this.scheduleForm.value['startDate']).format('YYYY-MM-DD') : null,
        duration: this.scheduleForm.value['duration'],
        startTime: this.scheduleForm.value['startTime']
      }
      this.spinner.show();
      this.examinationService.getPredictedScheduleByExamId(params).subscribe(res => {
        if (res) {
          this.examinationService.getHolidays(params.startDate, this.classroomId).subscribe(data => {
            this.holidays = [];
            if (data && data.length > 0) {
              data.forEach(ele => {
                this.holidays.push(ele['fromDate'])
              })
            }
            this.calculateDate();
          });
          this.predictedSchedules = res;
        }
        this.spinner.hide();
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
    this.predictedSchedules.forEach(array1Ttem => {
      if (array1Ttem.date == schedule.date) {
        this.predictedSchedules.splice(this.predictedSchedules.findIndex(ele => ele['subjectId'] == schedule['subjectId']), 1);
        const remaining = this.predictedSchedules.filter(ele => ele['date'] >= array1Ttem.date)
        remaining.forEach(rec => {
          let date = rec['date'].split('-');
          let day: any = parseInt(date[2]) - 1;
          day = day.toString();
          if (day.toString().length === 1) {
            day = '0' + day.toString();
          }
          rec['date'] = date[0] + '-' + date[1] + '-' + day.toString();
        });
      }
    });
    // this.calculateDate();
    this.predictedSchedules = [...this.predictedSchedules];
    this.cd.detectChanges();
  }

  calculateDate() {
    this.predictedSchedules.forEach(array1Ttem => {
      this.holidays.forEach(array2Item => {
        if (array1Ttem.date == array2Item) {
          const remaining = this.predictedSchedules.filter(ele => ele['date'] >= array1Ttem.date)
          remaining.forEach(rec => {
            let date = rec['date'].split('-');
            let day: any = parseInt(date[2]) + 1;
            day = day.toString();
            if (day.toString().length === 1) {
              day = '0' + day.toString();
            }
            rec['date'] = date[0] + '-' + date[1] + '-' + day.toString();
          });
        }
      });
    });
    this.predictedSchedules = [...this.predictedSchedules];
    console.log(this.predictedSchedules)
  }

  save(modal: any) {
    this.isFormSubmitted = true;
    if (this.scheduleForm.invalid) {
      return;
    }
    const formValue = this.scheduleForm.value;
    formValue['subjectShedule'] = this.predictedSchedules;
    console.log(formValue)
    this.spinner.show();
    this.createSchedule(formValue, modal);
  }

  private createSchedule(formValue, modal: any) {
    this.examinationService.createSchedule(formValue).subscribe((schedule: ExamScheduleList) => {
      this.spinner.hide();
      this.bsModalRef.hide();
      this.copyExamSchedule();
      // Swal.fire({
      //   title: `Schedule has been created successfully.`,
      //   text: "Would you like to copy this schedule to other classrooms?",
      //   icon: 'success',
      //   showCancelButton: true,
      //   confirmButtonColor: '#3085d6',
      //   cancelButtonColor: '#d33',
      //   confirmButtonText: 'Copy Exam Schedule',
      //   allowOutsideClick: false
      // }).then((result) => {
      //   if (result.isConfirmed) {
      //     this.bsModalRef.hide();
      //     this.copyExamSchedule();
      //   } else if (result.isDismissed) {
      //     this.bsModalRef.hide();
      //   }
      // });
      // modal.fire();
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
