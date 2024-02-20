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
  selector: 'app-copy-exam-popup',
  templateUrl: './copy-exam-popup.component.html',
  styleUrls: ['./copy-exam-popup.component.scss']
})
export class CopyExamPopupComponent implements OnInit {
  classroomId: any;
  classroomIdList: any;
  isFormSubmitted: boolean;
  onClose: Subject<boolean> = new Subject();
  test: Test = new Test();
  examId: any;
  error: string;
  exams: any = [];

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.getExams();
  }

  classroomChangedMultiple(item) {
    this.classroomIdList = item;
  }

  getExams() {
    this.examinationService.getExams(this.classroomId).subscribe(res => {
      if (res) {
        this.exams = res;
      } else {
        this.exams = [];
      }
    }, error => {
      if (error.status === 400) {
        this.error = error['error'].message;
      } else if (error.status === 406) {
        this.error = error['error'].message;
      }
    })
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
    if (this.examId && this.examId.length > 0 && this.classroomIdList && this.classroomIdList.length > 0) {
      let exam = '', classroom = '';
      if (this.examId && this.examId.length > 0) {
        this.examId.forEach(element => {
          exam += element + ',';
        });
      }
      if (this.classroomIdList && this.classroomIdList.length > 0) {
        this.classroomIdList.forEach(element => {
          classroom += element + ',';
        });
      }
      const params = {
        classroomIdList: classroom.substring(0, classroom.length - 1),
        examId: exam.substring(0, exam.length - 1),
      };
      this.spinner.show();
      this.examinationService.copyExamSetup(params).subscribe(
        () => {
          this.spinner.hide();
          
          this.toastr.success(`Exams has been copied successfully.`, 'Success');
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
