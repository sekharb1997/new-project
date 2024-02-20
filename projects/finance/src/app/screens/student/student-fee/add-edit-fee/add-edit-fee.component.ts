import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption, MessageService, LookupService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-edit-fee',
  templateUrl: './add-edit-fee.component.html',
  styleUrls: ['./add-edit-fee.component.scss']
})
export class AddEditFeeComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  studentFee: any
  studentProfileId: number;
  classroomId: number;
  academicYear: string;
  concessionList: any[] = [];
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  isConcessionCodeRequired = false;
  academicYears: string[] = [];

  studentFeeForm = new FormGroup({
    studentFeeId: new FormControl(null),
    feeHead: new FormControl(null, Validators.required),
    feeTerm: new FormControl(null),
    student: new FormControl(null),
    feeAmount: new FormControl(null),
    concessionAmount: new FormControl(0),
    concessionCode: new FormControl(null),
    dueDate: new FormControl(null),
    academicYear: new FormControl(null),
    classroomId: new FormControl(null),
  });
  isFormSubmitted: boolean;
  error: string;
  maxConcessionAmount: number;
  isConssesionCode = true;
  isFeeHead = false;
  showAcademicYearDropDown = false;
  classrooms: any = [];

  constructor(
    private bsModalRef: BsModalRef,
    private financeService: FinanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService,
    private lookupService: LookupService,
  ) { }

  ngOnInit(): void {
   
    this.initializeFee();
  }

  get finalAmount() {
    if (this.studentFeeForm && this.studentFeeForm.value && this.studentFeeForm.value.feeAmount) {
      if (Number(this.studentFeeForm.value.feeAmount) > 0 && Number(this.studentFeeForm.value.concessionAmount) > 0) {
        return Number(this.studentFeeForm.value.feeAmount) - Number(this.studentFeeForm.value.concessionAmount);
      } else if (Number(this.studentFeeForm.value.feeAmount) > 0) {
        return Number(this.studentFeeForm.value.feeAmount);
      }
    }
    return 0;
  }

  private initializeFee() {
    this.studentFeeForm.get('classroomId').setValue(this.classroomId);
    if (this.studentFee?.studentFeeId) {
      const studentFee = Object.assign(this.studentFee, {
        academicYear: this.academicYear,
        classroomId: this.classroomId
      });
      this.studentFeeForm.patchValue(studentFee);
      console.log(studentFee)
      this.studentFeeForm.get('dueDate').setValue(studentFee?.dueDate ? DateUtility.stringToDate(studentFee?.dueDate) : null);

      this.getFeeConcessionSetup(this.studentFee.feeHead.feeHeadSetupId);
      this.studentFeeForm.get('concessionCode').setValue(this.studentFee?.concessionCode);
      this.studentFeeForm.get('concessionAmount').setValue(this.studentFee?.concessionAmount);
    }
    if (!this.studentFeeForm?.value?.student?.studentProfileId) {
      this.studentFeeForm.patchValue({
        student: {
          studentProfileId: this.studentProfileId
        }
      });
    }
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.studentFee);
    this.close();
  }

  save() {
    this.isFormSubmitted = true;
    if (this.studentFeeForm.value['concessionAmount'] != null && this.studentFeeForm.value['concessionAmount'] != '') {
      if (this.studentFeeForm.value['concessionCode'] == null || this.studentFeeForm.value['concessionCode'] == '') {
        this.isConcessionCodeRequired = true;
        return false;
      } else {
        this.isConcessionCodeRequired = false;
      }
    } else {
      this.isConcessionCodeRequired = false;
    }
    if (this.studentFeeForm?.invalid) {
      return;
    }
    if (this.studentFeeForm.value['concessionAmount'] > this.studentFeeForm.value['feeAmount']) {
      this.toastr.error('Maximum allowed concession is Fee-Amount(' + this.studentFeeForm.value['feeAmount'] + ')');
      return false;
    }
    const formValue = this.studentFeeForm?.value;
    this.spinner.show();
    if (this.studentFee?.studentFeeId) {
      this.updateStudentFee(formValue);
    } else {
      this.addStudentFee(formValue);
    }
  }

  private updateStudentFee(formValue) {
    this.financeService.updateStudentFee(formValue?.studentFeeId, formValue).subscribe((studentFee: any) => {
      this.studentFee = studentFee;
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private addStudentFee(formValue) {
    this.financeService.addStudentFee(this.studentProfileId, formValue).subscribe((shifts: any) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error?.status === 400) {
      this.error = error?.error?.message;
    }
  }

  headChangeEvent(event: any) {
    console.log(event);
    if (event?.value) {
      this.studentFeeForm.patchValue({
        feeTerm: {
          feeTermSetupId: event?.value
        }
      });
    } else {
      this.studentFeeForm.patchValue({
        feeTerm: null
      });
    }
    if (event?.parentValue) {
      this.studentFeeForm.patchValue({
        feeHead: {
          feeHeadSetupId: event?.parentValue
        }
      });
      this.getFeeConcessionSetup(event?.parentValue);
    } else {
      this.studentFeeForm.patchValue({
        feeHead: null
      });
      this.resetConcessionAmount();
      this.concessionList = [];
    }

    if (event?.parentValue == null || event?.parentValue == '') {
      this.isFeeHead = true;
      return false;
    } else {
      this.isFeeHead = false;
    }
  }

  concessionCodeChange() {
    this.updateConcessionAmount();
    if (this.studentFeeForm.value['concessionAmount'] != null && this.studentFeeForm.value['concessionAmount'] != '') {
      if (this.studentFeeForm.value['concessionCode'] == null || this.studentFeeForm.value['concessionCode'] == '') {
        this.isConcessionCodeRequired = true;
        return false;
      } else {
        this.isConcessionCodeRequired = false;
      }
    } else {
      this.isConcessionCodeRequired = false;
    }
    if (this.studentFeeForm.value['concessionCode'] && this.studentFeeForm.value['concessionCode'] != '') {
      this.isConssesionCode = false;
    } else {
      this.isConssesionCode = true;
    }
  }

  feeAmountChanged() {
    this.updateConcessionAmount();
  }

  private updateConcessionAmount() {
    this.maxConcessionAmount = 0;
    if (Array.isArray(this.concessionList)) {
      for (const concession of this.concessionList) {
        if (concession?.concessionCode === this.studentFeeForm?.value?.concessionCode) {
          if (concession?.concessionAmount) {
            this.studentFeeForm.patchValue({
              concessionAmount: Number(concession?.concessionAmount)
            });
          } else if (concession?.concessionPercentage && !isNaN(concession?.concessionPercentage)) {
            this.studentFeeForm.patchValue({
              concessionAmount: (Number(this.studentFeeForm?.value?.feeAmount) * Number(concession?.concessionPercentage)) / 100
            });
          }
          this.maxConcessionAmount = this.studentFeeForm.value.concessionAmount;
        }
      }
    }
  }

  private getFeeConcessionSetup(feeHeadSetupId: number) {
    this.resetConcessionAmount();
    this.financeService.getFeeConcessionSetup(feeHeadSetupId).subscribe((concessionList: any[]) => {
      this.concessionList = concessionList;
      // if (this.studentFeeForm.value.studentFeeId) {
      //   this.concessionList.findIndex((item) => )
      // }
    },
      error => {
        this.concessionList = [];
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private resetConcessionAmount() {
    this.studentFeeForm.patchValue({
      concessionAmount: 0,
      concessionCode: null
    });
  }

  showAcademicYears(){
    this.getClassrooms();
    this.showAcademicYearDropDown = true;
  }
  
  getClassrooms() { 
    this.spinner.show();
    this.financeService.getStudentClasses(this.studentProfileId).subscribe(res => {
      if (res.length) {
        this.classrooms = res;
        this.classroomId =  this.classrooms[0]?.classroomId;
        this.academicYear = this.classrooms[0]?.academicYear;
        this.studentFeeForm.patchValue({academicYear: this.academicYear});    
      } else {
        this.classrooms = [];
      }
      this.spinner.hide();
    }, error => {
      this.classrooms = [];
      this.spinner.hide();
    });
  }

  classroomChanged(event?) {
    this.academicYear = event?.academicYear;  
    this.studentFeeForm.patchValue({academicYear: this.academicYear});    
    this.classroomId =  event?.classroomId;
  }

}
