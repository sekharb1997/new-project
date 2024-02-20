import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { FeeReceiptTemplateService, FinanceService } from '@finance-core';
import { EmployeeService } from '@hr-core';
import { BankAccount, EmployeeBasicInfo, Fee, FeePayment, FeeReceiptTemplate, FeeTermDrp, LookupCategory, Payment } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption, LookupService, MessageService } from 'projects/common/src/lib';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-pay-all',
  templateUrl: './pay-all.component.html',
  styleUrls: ['./pay-all.component.scss']
})
export class PayAllComponent implements OnInit {
  isChequeNumber = false;
  studentProfileId: number;
  studentFees: Fee[] = [];
  selectedStudentFee: any = {};
  onClose: Subject<string> = new Subject();
  lookupCategory: any = LookupCategory;
  paymentForm = new FormGroup({
    invoiceNumber: new FormControl(null),
    controlNumber: new FormControl(null),
    paymentDate: new FormControl(new Date(), Validators.required),
    paymentMethod: new FormControl(null, Validators.required),
    paymentDescription: new FormControl(null),
    checkNbr: new FormControl(null),
    paymentReferenceNbr: new FormControl(null),
    transactionStatus: new FormControl(null),
    clearanceStatus: new FormControl(null),
    paymentClearedDate: new FormControl(null),
    paymentSource: new FormControl('Spectrum'),
    bankAccount: new FormControl(null, Validators.required),
    student: new FormControl(),
    paymentsList: new FormArray([]),
    //feeReceiptTemplateName: new FormControl(null, Validators.required),
    receivedBy: new FormControl(sessionStorage.getItem('employeeName'), Validators.required)
  });
  paymentsList = this.paymentForm.get("paymentsList") as FormArray;
  bankAccount: BankAccount[];
  paymentMethods: string[] = ['Cash', 'Cheque', 'Online'];
  academicYears: string[] = [];
  academicYear: string;
  headDrp: any[] = [];
  selectedTerm: FeeTermDrp;
  isFormSubmitted: boolean = false;
  totalAmount: number = 0;
  headError: string = null;
  invoice: string = null;
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  employees: any;
  employee$: Observable<any>;
  employeeInput$ = new Subject<string>();
  employeeLoading = false;
  feeReceiptTemplates: FeeReceiptTemplate[] = [];
  sendNotification = true;
  feePayment: FeePayment;
  classroomId: any;
  selectedAcademicYear: any;
  isNew = false;

  constructor(
    private bsModalRef: BsModalRef,
    private financeService: FinanceService,
    private spinner: NgxSpinnerService,
    private employeeService: EmployeeService,
    private messageService: MessageService,
    private lookupService: LookupService,
    private feeReceiptTemplateService: FeeReceiptTemplateService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadEmployee();
    this.getPaymentMethodLookup();
    //this.getFeeReceiptTemplates();
    this.initalizeData();
    this.getSchoolBankAccounts();
    this.gtLoginEmployee();
    this.calculateTotal();
  }

  private initalizeData() {
    if (this.feePayment) {
      this.totalAmount = 0;
      this.paymentForm.patchValue(this.feePayment);
      this.paymentForm.get('paymentDate').setValue(this.feePayment?.paymentDate ? DateUtility.stringToDate(this.feePayment?.paymentDate) : null)
      if (this.feePayment.paymentsList?.length > 0) {
        this.feePayment.paymentsList.forEach((payment) => {
          this.totalAmount += payment.paymentAmount;
          this.addNewFilledRow(payment);
        });
      }
    } else {
      const params = {
        studentProfileId: this.studentProfileId,
        academicYear: this.selectedStudentFee?.academicYear,
        // classroomId: this.classroomId
      }
      this.lookupService.feeHeadsForPayment(params).subscribe(result => {
        if (Array.isArray(result)) {
          var total = 0;
          for (const studentFee of result) {
            if (Array.isArray(studentFee?.feeItemList)) {
              
              for (const term of studentFee?.feeItemList) {
                total = total + term?.dueAmount;
                const group = new FormGroup({
                  studentFeeId: new FormControl(term?.studentFeeId, [Validators.required]),
                  paymentAmount: new FormControl(term?.dueAmount,  [Validators.required]),
                  dueAmount: new FormControl(term?.dueAmount),
                  feeHead: new FormControl(term?.feeHead?.headName, [Validators.required]),
                  feeTerm: new FormControl(term?.feeTerm?.termName, [Validators.required]),
                  isPaymentAmount: new FormControl(false),                  
                  academicYear: new FormControl(term?.academicYear),
                  isNew: new FormControl(false)
                });
                this.totalAmount = total;
                this.paymentsList.push(group);
              }
            }
          }
        }
      }, err => {
        if (err.status == 406) {
          this.toastr.error(err['error'].message, 'Error')
        }
      });
      if (Array.isArray(this.studentFees)) {
        for (const studentFee of this.studentFees) {
          this.academicYears.push(studentFee?.academicYear);
        }
      }
      this.paymentForm.patchValue({
        student: {
          studentProfileId: this.studentProfileId
        },
      });
    }
  }

  addNewRow() {
    const group = new FormGroup({
      studentFeeId: new FormControl(null, [Validators.required]),
      paymentAmount: new FormControl(null, [Validators.required]),
      dueAmount: new FormControl(null),
      feeHead: new FormControl(null, [Validators.required]),
      feeTerm: new FormControl(null, [Validators.required]),
      isPaymentAmount: new FormControl(false),
      isNew: new FormControl(true),
      academicYear: new FormControl(''),
    });
    this.paymentsList.push(group);
  }

  addNewFilledRow(payment: Payment) {
    const group = new FormGroup({
      studentFeeId: new FormControl(payment.studentFeeId),
      paymentAmount: new FormControl(payment.paymentAmount, [Validators.required]),
      dueAmount: new FormControl(null),
      feeHead: new FormControl(payment.feeHead),
      feeTerm: new FormControl(payment.feeTerm),
      isPaymentAmount: new FormControl(false)
    });
    this.paymentsList.push(group);
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.invoice);
    this.close();
  }

  private getSchoolBankAccounts() {
    this.spinner.show();
    this.financeService.getSchoolBankAccounts().subscribe((bankAccount: BankAccount[]) => {
      this.bankAccount = bankAccount;
      if (this.feePayment && this.feePayment?.bankAccount.bankAccountId && this.bankAccount) {
        const index = this.bankAccount.findIndex((acc) => acc.bankAccountId === this.feePayment?.bankAccount.bankAccountId);
        this.paymentForm.patchValue({
          bankAccount: this.bankAccount[index]
        });
      }
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  save() {
    this.isFormSubmitted = true;
    if (Array.isArray(this.paymentsList?.value)) {
      for (const payment of this.paymentsList?.value) {
        if (payment['feeHead'] == null || payment['feeHead'] == '') {
          payment.isHeadName = true;
        } else {
          payment.isHeadName = false;
        }

        if (payment['paymentAmount'] == null || payment['paymentAmount'] == '') {
          payment.isPaymentAmount = true;
        } else {
          payment.isPaymentAmount = false;
        }
      }
    }
    if (this.paymentForm.value['paymentMethod'] && this.paymentForm.value['paymentMethod'] == 'Cheque') {
      if (this.paymentForm.value['checkNbr'] == null || this.paymentForm.value['checkNbr'] == '') {
        this.isChequeNumber = true;
        return;
      } else {
        this.isChequeNumber = false;
      }
    }
    if (this.paymentForm.invalid || this.paymentsList?.controls?.length === 0) {
      return;
    };
    if (this.feePayment) {
      this.updatePayment();
    } else {
      this.savePayment();
    }
  }

  savePayment() {
    this.paymentForm.value['paymentDate'] = this.paymentForm.value['paymentDate'] ? moment(this.paymentForm.value['paymentDate']).format('YYYY-MM-DD') : null;
    this.spinner.show();
    this.financeService.addFeePayment(this.paymentForm?.value, this.sendNotification).subscribe((data: any) => {
      this.invoice = data?.invoice;
      this.toastr.success('Request has been submitted successfully.','Success');
      // if (this.sendNotification) {
      //   this.SendPaymentNotification();
      // }
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  updatePayment() {
    this.paymentForm.value['paymentDate'] = this.paymentForm.value['paymentDate'] ? moment(this.paymentForm.value['paymentDate']).format('YYYY-MM-DD') : null;
    this.spinner.show();
    this.financeService.updateFeePayment(this.paymentForm?.value, this.sendNotification).subscribe((data: any) => {
      this.invoice = data?.invoice;
      this.toastr.success('Request has been submitted successfully.','Success');
      // if (this.sendNotification) {
      //   this.SendPaymentNotification();
      // }
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  headChangeEvent(term: any, i: number) {
    if (term?.studentFeeId) {
      if (this.paymentsList?.value?.length > 0) {
        let isExist = false;
        for (const payment of this.paymentsList?.value) {
          if (payment?.studentFeeId === term?.studentFeeId) {
            isExist = true;
          }
        }
        if (isExist) {
          this.paymentsList.controls[i].patchValue({
            studentFeeId: null,
            paymentAmount: null,
            dueAmount: null,
            feeHead: null,
            feeTerm: null
          })
          this.paymentsList.controls[i].setErrors({ isDuplicate: true })
          return;
        }
      }
    } else {
      return;
    }
    this.paymentsList.controls[i].patchValue({
      studentFeeId: term?.studentFeeId,
      paymentAmount: null,
      dueAmount: term?.dueAmount,
      feeHead: term?.feeHead?.headName,
      feeTerm: term?.feeTerm?.termName,
      academicYear: term?.academicYear,
    });
    this.paymentsList.controls[i].get('paymentAmount').setValidators([Validators.required, Validators.max(term?.dueAmount)])
    if (Array.isArray(this.paymentsList?.value)) {
      for (const payment of this.paymentsList?.value) {
        if (payment['feeHead'] == null || payment['feeHead'] == '') {
          payment.isHeadName = true;
        } else {
          payment.isHeadName = false;
        }

        if (payment['paymentAmount'] == null || payment['paymentAmount'] == '') {
          payment.isPaymentAmount = true;
        } else {
          payment.isPaymentAmount = false;
        }
      }
    }
  }

  removePayment(index: number) {
    this.paymentsList.removeAt(index);
    this.calculateTotal();
  }

  calculateTotal() {
    let totalAmount = 0;
    if (Array.isArray(this.paymentsList?.value)) {
      for (const payment of this.paymentsList?.value) {
        if (payment['paymentAmount'] == null || payment['paymentAmount'] == '') {
          payment.isPaymentAmount = true;
        } else {
          payment.isPaymentAmount = false;
        }
        totalAmount += payment?.paymentAmount;
      }
    }
    this.totalAmount = totalAmount;
  }

  private loadEmployee() {
    this.spinner.show();
    this.employeeService.getAllEmployees().subscribe((data) => {
      this.employees = data;
      this.spinner.hide();
    },
      () => {
        this.employees = [];
        this.spinner.hide();
      });
  }

  private gtLoginEmployee() {
    this.spinner.show();
    this.employeeService.getLoginEmployee().subscribe((data: any) => {
      this.paymentForm.patchValue({
        receivedBy: data.fullName
      });
      this.spinner.hide();
    },
      () => {
        this.spinner.hide();
      });
  }

  employeeTrackByFn(item: EmployeeBasicInfo) {
    return item?.employeeProfileId;
  }

  private getPaymentMethodLookup() {
    this.lookupService.lookup(LookupCategory.PAYMENT_METHOD).subscribe((x: string[]) => {
      this.paymentMethods = x;
    });
  }

  private getFeeReceiptTemplates() {
    this.spinner.show();
    this.feeReceiptTemplateService.get().subscribe((result) => {
      this.feeReceiptTemplates = result;
      if (this.feeReceiptTemplates?.length === 1) {
        this.paymentForm.patchValue({
          feeReceiptTemplateName: this.feeReceiptTemplates[0].templateName
        });
      }
      this.spinner.hide();
    }, () => {
      this.spinner.hide();
    });
  }

  private SendPaymentNotification() {
    const reqBody = {
      studentProfileId: this.studentProfileId,
      // invoiceNumber: 0,
      paymentDate: this.paymentForm.value.paymentDate,
      notificationType: 'SMS',
      paymentAmount: this.totalAmount
    }
    this.spinner.show();
    this.financeService.sendPaymentNotification(reqBody).subscribe(() => {
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  routeToFeeTemplateSetup()
  {
    this.bsModalRef.hide();
  }

}
