import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { Exam, LookupCategory } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { ExaminationService } from '../../../core/service/examination.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-exam-popup',
  templateUrl: './add-edit-exam-popup.component.html',
  styleUrls: ['./add-edit-exam-popup.component.scss']
})
export class AddEditExamPopupComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  exam: Exam = new Exam();
  classroomId: number;
  examTypes: string[] = [];
  lookupCategory: any = LookupCategory;

  examForm = new FormGroup({
    examId: new FormControl(null),
    classroomId: new FormControl(null),
    examName: new FormControl(''),
    examType: new FormControl(null),
    scheduleStatus: new FormControl(''),
    marksStatus: new FormControl(''),
    // isActive: new FormControl('Y')
  });
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private lookupService: LookupService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.initializeExam();
  }

  private initializeExam() {
    this.getExamTypes();
    if (this.exam?.examId) {
      const exam = Object.assign(this.exam, {});
      this.examForm.patchValue(exam);
      this.examForm.addControl('tests', new FormControl(exam?.tests));
    } else {
      this.examForm.patchValue({
        classroomId: this.classroomId
      });
      this.examForm.addControl('tests', new FormControl(this.exam?.tests));
    }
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
    if (this.examForm.invalid) {
      return;
    }
    const formValue = this.examForm.value;
    this.spinner.show();
    if (this.exam?.examId) {
      this.updateExam(formValue);
    } else {
      this.addExam(formValue);
    }
  }

  private updateExam(formValue: Exam) {
    this.examinationService.updateExam(formValue).subscribe((exam: Exam) => {
      this.spinner.hide();
      
      this.toastr.success(`Examination has been updated successfully.`, 'Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private addExam(formValue: Exam) {
    this.examinationService.add(formValue).subscribe((exam: Exam) => {
      this.spinner.hide();
      
      this.toastr.success(`Examination has been updated successfully.`, 'Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

  private getExamTypes() {
    this.lookupService.getExamTypes().subscribe(result => {
      this.examTypes = result;
    })
  }

}
