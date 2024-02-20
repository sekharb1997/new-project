import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { FeeSetupService } from '@finance-core';
import { FeeItemSetup, LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption, LookupService, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-edit-fee-setup-popup',
  templateUrl: './add-edit-fee-setup-popup.component.html',
  styleUrls: ['./add-edit-fee-setup-popup.component.scss']
})
export class AddEditFeeSetupPopupComponent implements OnInit {

  feeSetup: FeeItemSetup;
  feeSetupForm = new FormGroup({
    feeSetupId: new FormControl(null),
    academicYear: new FormControl(null),
    classroomId: new FormControl(null, Validators.required),
    feeCategory: new FormControl(null, Validators.required),
    feeAmount: new FormControl(null, Validators.required),
    dueDate: new FormControl(null, Validators.required),
  });
  isFormSubmitted: boolean;
  classroomId: number;
  academicYears: string[];
  categories: string[] = [];
  onClose: Subject<any> = new Subject();
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  feeTermSetupId: any;
  feeHeadSetupId: any;
  isFeeHead = false;
  isClassSection = false;
  error: string;

  constructor(
    private lookupService: LookupService,
    private bsModalRef: BsModalRef,
    private feeSetupService: FeeSetupService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.getCategory();
    this.initializeFee();
  }

  private initializeFee() {
    console.log(this.feeSetup)
    if (this.feeSetup?.feeSetupId) {
      const feeSetup = Object.assign(this.feeSetup, {});
      this.feeSetupForm.patchValue(feeSetup);
      this.feeSetupForm.get('dueDate').setValue(this.feeSetup?.dueDate ? DateUtility.stringToDate(this.feeSetup?.dueDate) : null);
    }
    this.classroomId = this.feeSetup.classroomId;
    this.classroomChangeEvent(this.classroomId);
    this.feeSetupForm.get('academicYear').setValue(this.feeSetup?.academicYear ? this.feeSetup?.academicYear : null);
    this.feeSetupForm.get('feeCategory').setValue(this.feeSetup?.feeCategory);
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next();
    this.close();
  }

  classroomChangeEvent(event) {
    this.isClassSection = false;
    this.feeSetupForm.patchValue({
      classroomId: event
    });
  }

  private getAcademicData() {
    this.lookupService.getAcademicYears().subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  private getCategory() {
    this.lookupService.lookup(LookupCategory.FEE_CATEGORY).subscribe((result: string[]) => {
      this.categories = result;
    }, error => {
      this.categories = [];
    })
  }

  headChangeEvent(event: any) {
    if (event?.value) {
      this.isFeeHead = false;
      this.feeTermSetupId = event?.value;
    } else {
      this.feeTermSetupId = null;
    }
    if (event?.parentValue) {
      this.isFeeHead = false;
      this.feeHeadSetupId = event?.parentValue;
    } else {
      this.feeHeadSetupId = null;
    }

    if(!this.feeSetup?.feeSetupId) {
      if (this.feeHeadSetupId == null || this.feeHeadSetupId == '') {
        this.isFeeHead = true;
        return false;
      }
    }
  }

  save() {
    this.isFormSubmitted = true;
    if (this.feeSetupForm.value['classroomId'] == null || this.feeSetupForm.value['classroomId'] == '') {
      this.isClassSection = true;
      return false;
    }
    if(!this.feeSetup?.feeSetupId) {
      if (this.feeHeadSetupId == null || this.feeHeadSetupId == '') {
        this.isFeeHead = true;
        return false;
      }
    }
    if (this.feeSetupForm?.invalid) {
      return;
    }
    const formValue = this.feeSetupForm?.value;
    if(this.feeSetup?.feeSetupId) {
      formValue['feeTerm'] = {
        feeTermSetupId: this.feeSetup?.feeTerm?.feeTermSetupId
      };
      formValue['feeHead'] = {
        feeHeadSetupId: this.feeSetup?.feeHead?.feeHeadSetupId
      };
    } else {
      formValue['feeTerm'] = {
        feeTermSetupId: this.feeTermSetupId
      };
      formValue['feeHead'] = {
        feeHeadSetupId: this.feeHeadSetupId
      };
    }
    
    this.spinner.show();
    if (this.feeSetup?.feeSetupId) {
      this.updateFeeSetup(formValue);
    } else {
      this.addFeeSetup(formValue);
    }
  }

  private updateFeeSetup(formValue) {
    this.feeSetupService.updateFeeSetup(formValue).subscribe((data: FeeItemSetup) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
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

  private addFeeSetup(formValue: FeeItemSetup) {
    this.feeSetupService.addFeeSetup([formValue]).subscribe((data: FeeItemSetup) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.handleError(error);
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

}
