import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Test } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-copy-exam-schedule-popup',
  templateUrl: './copy-exam-schedule-popup.component.html',
  styleUrls: ['./copy-exam-schedule-popup.component.scss']
})
export class CopyExamSchedulePopupComponent implements OnInit {
  classroomId: any;
  classroomIdList: any;
  isFormSubmitted: boolean;
  onClose: Subject<boolean> = new Subject();
  error: string;
  examId: any;

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService) { }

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

  save() {
    this.isFormSubmitted = true;
    if (this.classroomIdList && this.classroomIdList.length > 0) {
      let classroom = '';
      if (this.classroomIdList && this.classroomIdList.length > 0) {
        this.classroomIdList.forEach(element => {
          classroom += element + ',';
        });
      }
      const params = {
        examId: this.examId,
        classroomIdList: classroom.substring(0, classroom.length - 1)
      };
      this.spinner.show();
      this.examinationService.copyExamScheduleSetup(params).subscribe(
        () => {
          this.spinner.hide();
          this.bsModalRef.hide();
          this.toastr.success('Exam Schedule has been copied successfully');
          // modal.fire();
        },
        (error) => {
          this.spinner.hide();
          if (error.status === 400) {
            this.error = error['error'].message;
          } else if (error.status === 406) {
            this.error = error['error'].message;
          }
        }
      );
    } else {
      return;
    }
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
