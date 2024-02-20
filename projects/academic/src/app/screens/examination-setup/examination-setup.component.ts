import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Exam } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { ExaminationService } from '../../core/service/examination.service';
import { AddEditExamPopupComponent } from './add-edit-exam-popup/add-edit-exam-popup.component';
import { CopyExamPopupComponent } from './copy-exam-popup/copy-exam-popup.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-examination-setup',
  templateUrl: './examination-setup.component.html',
  styleUrls: ['./examination-setup.component.scss']
})
export class ExaminationSetupComponent implements OnInit {

  search = {
    classroomId: null,
    status: true
  }
  examinations: Exam[] = [];
  selectedExam: Exam;
  examinationModalRef: BsModalRef;
  copyExamModalRef: BsModalRef;
  isSubmitted = false;

  constructor(
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService,
    private roleService: RoleService,
    private _router: Router,
    private toastr: ToastrService
  ) {
    const state: any = this._router.getCurrentNavigation()?.extras.state;
    if (state) {
      this.search.classroomId = state.classroomId;
    }
   }

  ngOnInit(): void { }

  selectExam(exam: Exam) {
    this.selectedExam = exam;
  }

  getExamination() {
    this.spinner.show();
    this.isSubmitted =  true;
    this.examinationService.getExaminationByClassroom(this.search).subscribe(
      (res: Exam[]) => {
        this.examinations = res;
        if (this.selectedExam && this.selectedExam.examId && this.examinations?.length) {
          this.selectedExam = this.examinations.find(e => e.examId == this.selectedExam?.examId);
        }
        this.spinner.hide();
      },
      (error) => {
        this.examinations = [];
        this.selectedExam = null;
        this.spinner.hide();
      }
    );
  }

  addExamination() {
    const initialState = {
      classroomId: this.search?.classroomId
    };
    this.examinationModalRef = this.modalService.show(AddEditExamPopupComponent, { initialState, class: "modal-lg" });
    this.examinationModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.getExamination();
      }
    });
  }

  editExamination(exam: Exam) {
    const initialState = {
      classroomId: this.search?.classroomId,
      exam
    };
    this.examinationModalRef = this.modalService.show(AddEditExamPopupComponent, { initialState, class: "modal-lg" });
    this.examinationModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.getExamination();
      }
    });
  }

  deleteExamination(exam) {
    this.examinationService.deleteExam(exam.examId).subscribe(res=>{
      this.toastr.success('Request has been submitted successfully.','Success');
      this.getExamination();
    });
  }

  actionButton(event) {
    event.stopPropagation();
  }

  copyExamSetup() {
    if(this.search?.classroomId) {
      const initialState = {
        classroomId: this.search?.classroomId
      };
      this.copyExamModalRef = this.modalService.show(CopyExamPopupComponent, { initialState, class: "modal-lg" });
      this.copyExamModalRef.content.onClose.subscribe(result => {
        if (result) {
          this.getExamination();
        }
      });
    } else {
      this.messageService.error(400, 'Please select classroom filter', 'Error');
    }
  }

  publish() {
    this.spinner.show();
    this.examinationService.publishSchedule(this.selectedExam?.examId).subscribe(
      (res: Exam) => {
        this.selectedExam.scheduleStatus = 'PUBLISHED';
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  unpublish() {
    const body = JSON.parse(JSON.stringify(this.selectedExam));
    body.scheduleStatus = 'PENDING';
    this.spinner.show();
    this.examinationService.updateExam(body).subscribe((exam: Exam) => {
      this.selectedExam.scheduleStatus = 'PENDING';
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  isAllowed(sg: string) {
    return this.roleService.securityRights(sg);
  }

}
