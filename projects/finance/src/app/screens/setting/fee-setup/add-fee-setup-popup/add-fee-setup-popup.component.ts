import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, FormArray } from '@angular/forms';
import { FeeSetupService } from '@finance-core';
import { FeeItemSetup, LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption, LookupService, MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-fee-setup-popup',
  templateUrl: './add-fee-setup-popup.component.html',
  styleUrls: ['./add-fee-setup-popup.component.scss']
})
export class AddFeeSetupPopupComponent implements OnInit {

  feeSetup: FeeItemSetup;
  feeSetupForm = new FormGroup({
    feeSetupList: new FormArray([]),
    classroomId: new FormControl(null, Validators.required),
    feeCategory: new FormControl(null, Validators.required),
  });
  feeSetupList = this.feeSetupForm.get("feeSetupList") as FormArray;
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
  totalAmount: number = 0;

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
    this.addNewRow();
    this.classroomId = this.feeSetup.classroomId;
    this.classroomChangeEvent(this.classroomId);
    this.feeSetupForm.get('feeCategory').setValue(this.feeSetup?.feeCategory);
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next();
    this.close();
  }

  addNewRow() {
    const group = new FormGroup({
      academicYear: new FormControl(null),
      classroomId: new FormControl(null),
      feeCategory: new FormControl(null),
      feeAmount: new FormControl(null, [Validators.required]),
      dueDate: new FormControl(null, [Validators.required]),
      feeHead: new FormControl(null, [Validators.required]),
      feeTerm: new FormControl(null, [Validators.required]),
    });
    this.feeSetupList.push(group);
  }

  removePayment(index: number) {
    this.feeSetupList.removeAt(index);
    this.calculateTotal();
  }

  calculateTotal() {
    let totalAmount = 0;
    if (Array.isArray(this.feeSetupList?.value)) {
      for (const payment of this.feeSetupList?.value) {
        if (payment['feeHead'] == null || payment['feeHead'] == '') {
          payment.isHeadName = true;
        } else {
          payment.isHeadName = false;
        }
        
        if (payment['feeAmount'] == null || payment['feeAmount'] == '') {
          payment.isFeeAmount = true;
        } else {
          payment.isFeeAmount = false;
        }

        if (payment['dueDate'] == null || payment['dueDate'] == '') {
          payment.isDueDate = true;
        } else {
          payment.isDueDate = false;
        }
        totalAmount += payment?.feeAmount;
      }
    }
    this.totalAmount = totalAmount;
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

  headChangeEvent(term: any, i: number) {
    this.feeSetupList.controls[i].patchValue({
      feeAmount: null,
      dueDate: null,
      feeHead: { feeHeadSetupId: term?.parentValue },
      feeTerm: { feeTermSetupId: term?.value },
    });
    if (Array.isArray(this.feeSetupList?.value)) {
      for (const payment of this.feeSetupList?.value) {
        if (payment['feeHead'] == null || payment['feeHead'] == '') {
          payment.isHeadName = true;
        } else {
          payment.isHeadName = false;
        }
        if (payment['feeAmount'] == null || payment['feeAmount'] == '') {
          payment.isFeeAmount = true;
        } else {
          payment.isFeeAmount = false;
        }

        if (payment['dueDate'] == null || payment['dueDate'] == '') {
          payment.isDueDate = true;
        } else {
          payment.isDueDate = false;
        }
      }
    }
  }

  save() {
    this.isFormSubmitted = true;
    if (this.feeSetupForm.value['classroomId'] == null || this.feeSetupForm.value['classroomId'] == '') {
      this.isClassSection = true;
      return false;
    }
    if (Array.isArray(this.feeSetupList?.value)) {
      for (const payment of this.feeSetupList?.value) {
        payment['classroomId'] = this.feeSetupForm.value['classroomId'];
        payment['feeCategory'] = this.feeSetupForm.value['feeCategory'];

        if (payment['feeHead'] == null || payment['feeHead'] == '') {
          payment.isHeadName = true;
        } else {
          payment.isHeadName = false;
        }

        if (payment['feeAmount'] == null || payment['feeAmount'] == '') {
          payment.isFeeAmount = true;
        } else {
          payment.isFeeAmount = false;
        }

        if (payment['dueDate'] == null || payment['dueDate'] == '') {
          payment.isDueDate = true;
        } else {
          payment.isDueDate = false;
        }
      }
    }
    if (this.feeSetupForm.invalid || this.feeSetupList?.controls?.length === 0) {
      return;
    };

    if (this.feeSetupForm?.invalid) {
      return;
    }
    const formValue = this.feeSetupForm?.value;
    this.spinner.show();
    this.addFeeSetup(formValue);
  }

  private addFeeSetup(formValue: any) {
    this.feeSetupService.addFeeSetup(formValue).subscribe((data: FeeItemSetup) => {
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
}
