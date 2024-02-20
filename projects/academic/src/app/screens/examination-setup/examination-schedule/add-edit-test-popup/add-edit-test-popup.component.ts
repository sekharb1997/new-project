import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Test } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExaminationService } from 'projects/academic/src/app/core/service/examination.service';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';
import { ExaminationScheduleComponent } from '../examination-schedule.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-test-popup',
  templateUrl: './add-edit-test-popup.component.html',
  styleUrls: ['./add-edit-test-popup.component.scss']
})
export class AddEditTestPopupComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  test: Test = new Test();
  examId: number;

  testForm = new FormGroup({
    testId: new FormControl(null),
    testName: new FormControl(''),
    examId: new FormControl(null),
    // isActive: new FormControl('Y')
  });
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.initializeTest();
  }

  private initializeTest() {
    if (this.test?.testId) {
      const test = Object.assign(this.test, {});
      this.testForm.patchValue(test);
    } else {
      this.testForm.patchValue({
        examId: this.examId
      });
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
    if (this.testForm.invalid) {
      return;
    }
    const formValue = this.testForm.value;
    this.spinner.show();
    if (this.test?.testId) {
      this.updateTest(formValue);
    } else {
      this.addTest(formValue);
    }
  }

  private updateTest(formValue: Test) {
    this.examinationService.updateTest(formValue).subscribe((test: Test) => {
      this.spinner.hide();
      
      this.toastr.success(`Test has been updated successfully.`, 'Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private addTest(formValue: Test) {
    this.examinationService.addTest(formValue).subscribe((test: Test) => {
      this.spinner.hide();
      
      this.toastr.success(`Test has been updated successfully.`, 'Success');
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

}
