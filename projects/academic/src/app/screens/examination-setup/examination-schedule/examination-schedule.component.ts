import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Exam, ExamSchedule, ExamScheduleList, Marks, Test } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/lib';
import { ExaminationService } from '../../../core/service/examination.service';
import { AddEditTestPopupComponent } from './add-edit-test-popup/add-edit-test-popup.component';
import { CreateScheduleComponent } from './create-schedule/create-schedule.component';
import { EditExaminationPopupComponent } from './edit-examination-popup/edit-examination-popup.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-examination-schedule',
  templateUrl: './examination-schedule.component.html',
  styleUrls: ['./examination-schedule.component.scss']
})
export class ExaminationScheduleComponent implements OnInit {

  @Output()
  refreshExaminations: EventEmitter<void> = new EventEmitter();
  @Input()
  get selectedExam(): Exam { return this._selectedExam; }
  set selectedExam(selectedExam: Exam) {
    this._selectedExam = selectedExam;
    this.getExamSchedule();
  }
  private _selectedExam = null;
  examScheduleList: ExamScheduleList;
  scheduleModalRef: BsModalRef;
  subjectMsg = false;

  constructor(
    private examinationService: ExaminationService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    if (this.examScheduleList?.schedule && this.examScheduleList?.schedule.length > 0) {
      this.subjectMsg = true;
    } else {
      this.subjectMsg = false;
    }
  }

  testScheduleDrop(event: CdkDragDrop<string[]>, index: number) {
    const schedule: ExamSchedule = { ...this.selectedExam.tests[index].schedule.schedule?.[event.currentIndex] };
    const params = {
      examId: this.selectedExam.examId,
      testId: this.selectedExam.tests[index].testId,
      fromOrder: event.previousIndex,
      toOrder: event.currentIndex
    };
    this.examinationService.changeTestOrder(params).subscribe((res) => {
      console.log(res);
    });
    moveItemInArray(this.selectedExam.tests[index].schedule.schedule, event.previousIndex, event.currentIndex);
  }

  examScheduleDrop(event: CdkDragDrop<string[]>) {
    const schedule: ExamSchedule = { ...this.examScheduleList.schedule[event.currentIndex] };
    const params = {
      examId: this.selectedExam.examId,
      fromOrder: event.previousIndex,
      toOrder: event.currentIndex
    };
    this.examinationService.changeExamOrder(params).subscribe((res) => {
      console.log(res);
    });
    moveItemInArray(this.examScheduleList.schedule, event.previousIndex, event.currentIndex);
  }

  private getExamSchedule() {
    const params = {
      examId: this.selectedExam.examId
    };
    this.spinner.show();
    this.examinationService.getExaminationSchedule(params).subscribe(
      (res: ExamScheduleList) => {
        this.examScheduleList = res;
        this.spinner.hide();
      },
      (error) => {
        this.examScheduleList = null;
        this.spinner.hide();
      }
    );
  }

  createExamSchedule() {
    const initialState = {
      examId: this.selectedExam?.examId,
      classroomId: this.selectedExam?.classroomId
    };
    this.scheduleModalRef = this.modalService.show(CreateScheduleComponent, { initialState, class: "modal-lg" });
    this.scheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.getExamSchedule();
      } else {
        this.subjectMsg = true;
      }
    }, err => {
      console.log('err', err);
    });
  }

  addTest() {
    const initialState = {
      examId: this.selectedExam?.examId
    };
    this.scheduleModalRef = this.modalService.show(AddEditTestPopupComponent, { initialState, class: "modal-md" });
    this.scheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.refreshExaminations.emit();
      }
    });
  }

  editTest(event, test: Test) {
    event.stopPropagation();
    const initialState = {
      examId: this.selectedExam?.examId,
      test
    };
    this.scheduleModalRef = this.modalService.show(AddEditTestPopupComponent, { initialState, class: "modal-md" });
    this.scheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.refreshExaminations.emit();
      }
    });
  }

  deleteTest( test: Test) {
    // event.stopPropagation();
    this.examinationService.deleteTest(test.testId).subscribe(res => {
      this.toastr.success(`Exam has been deleted.`, 'Success');
      this.refreshExaminations.emit();
    });
  }

  editSchedule(schedule) {
    const initialState = {
      schedule
    };
    this.scheduleModalRef = this.modalService.show(EditExaminationPopupComponent, { initialState, class: "modal-md" });
    this.scheduleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.getExamSchedule();
      }
    });
  }

  deleteSchedule( scheduleId) {
    this.spinner.show();
    const params = {
      scheduleId
    }
    this.examinationService.deleteExaminationSchedule(params).subscribe(
      (deleteRes) => {
        this.spinner.hide();
        this.toastr.success('Request has been submitted successfully.','Success');
        this.getExamSchedule();
      },
      () => (this.spinner.hide())
    );
  }

}
