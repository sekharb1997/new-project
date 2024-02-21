import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { Fee, FeeCategory, FeeItem, Student } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { FinanceService } from 'projects/finance/src/app/core/service/finance.service';
import { SelectFeesCopiedPopupComponent } from '../../../setting/fee-setup/select-fees-copied-popup/select-fees-copied-popup.component';
import { AddEditFeeComponent } from '../add-edit-fee/add-edit-fee.component';
import { ImportStudentFeePopupComponent } from '../import-student-fee-popup/import-student-fee-popup.component';
import { MakePaymentComponent } from '../make-payment/make-payment.component';
import { PayAllComponent } from '../pay-all/pay-all.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-fee-details',
  templateUrl: './fee-details.component.html',
  styleUrls: ['./fee-details.component.scss']
})
export class FeeDetailsComponent implements OnInit {

  studentProfileId: number;
  studentFees: Fee[] = [];
  feeModalRef: BsModalRef;
  student: any;
  @ViewChild(DatatableComponent) table: DatatableComponent;

  classroomId: number;
  academicYear: any;
  currAcademicYear: any;
  classrooms: any = [];
  isImport = false;
  onFilterChange = false;

  constructor(
    private financeService: FinanceService,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private modalService: BsModalService,
    private router: Router,
    private roleService: RoleService,
    private cd: ChangeDetectorRef,
    private toastr: ToastrService,
  ) { }

  ngOnInit(): void {
    this.getCurrentAcademicYear();
    const data: any = this.activatedRoute?.snapshot?.parent?.data?.studentData;
    if (data) {
      this.student = data;
      this.studentProfileId = data?.studentProfileId;
    }
    this.getClassrooms();
  }

  getCurrentAcademicYear() {
    this.financeService.getCurrentAcademicYear().subscribe(res => {
      if (res) {
        this.currAcademicYear = res['academicYear'];
      }
    });
  }

  getStudentOutstandingFees() {
    this.onFilterChange = false;
    const params = {
      studentProfileId: this.studentProfileId,
      academicYear: this.academicYear,
      classroomId: this.classroomId
    }
    this.spinner.show();
    this.financeService.getStudentOutstandingFees(params).subscribe((studentFees: Fee[]) => {
      this.handleResponse(studentFees);
      this.spinner.hide();
    },
      error => {
        this.handleResponse([]);
        this.studentFees = [];
        this.spinner.hide();
      });
  }

  getClassrooms() {
    this.spinner.show();
    this.financeService.getStudentClasses(this.studentProfileId).subscribe(res => {
      if (res.length) {
        this.classrooms = res;
        if (!this.classroomId) {
          this.classroomId = this.classrooms[0].classroomId;
          this.academicYear = this.classrooms[0].academicYear;
          this.classroomChanged(this.classrooms[0]);
          this.getStudentOutstandingFees();
        }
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
    this.onFilterChange = true;
    if (Array.isArray(this.studentFees)) {
      if(this.academicYear == this.currAcademicYear) {
        const importdata = this.studentFees.filter(ele => ele['academicYear'] == this.currAcademicYear);
        if (importdata && importdata.length > 0) {
          this.isImport = false;
          this.cd.detectChanges();
        } else {
          this.isImport = true;
          this.cd.detectChanges();
        }
      } else {
        this.isImport = false;
        this.cd.detectChanges();
      }
    }
    this.cd.detectChanges();
  }

  private handleResponse(studentFees: Fee[]) {
    this.studentFees = studentFees;
    this.calculateAmount();
  }

  private calculateAmount() {
    console.log(this.studentFees)
    if (Array.isArray(this.studentFees)) {
      if(this.academicYear == this.currAcademicYear) {
        const importdata = this.studentFees.filter(ele => ele['academicYear'] == this.currAcademicYear);
        if (importdata && importdata.length > 0) {
          this.isImport = false;
          this.cd.detectChanges();
        } else {
          this.isImport = true;
          this.cd.detectChanges();
        }
      } else {
        this.isImport = false;
        this.cd.detectChanges();
      }
      for (const fee of this.studentFees) {
        fee.finalAmount = 0;
        fee.dueAmount = 0;
        fee.overdueAmount = 0;
        if (Array.isArray(fee?.feeHeadList)) {
          for (const feeHead of fee?.feeHeadList) {
            if (Array.isArray(feeHead?.feeItemList)) {
              for (const feeItem of feeHead?.feeItemList) {
                fee.finalAmount += feeItem?.finalAmount || 0;
                fee.dueAmount += feeItem?.dueAmount || 0;
                fee.overdueAmount += feeItem?.overdueAmount || 0;
              }
            }
          }
        }
      }
    }
  }

  editStudentFee(feeItem: FeeItem, academicYear: string, i: any, j: any, rowIndex: any) {
    const initialState = {
      studentFee: JSON.parse(JSON.stringify(feeItem)),
      studentProfileId: this.studentProfileId,
      classroomId: this.student?.classroom?.classroomId,
      academicYear
    };
    this.feeModalRef = this.modalService.show(AddEditFeeComponent, { initialState, class: "modal-lg" });
    this.feeModalRef.content.onClose.subscribe(result => {
      if (result) {
        // this.studentFees[i].feeHeadList[j].feeItemList[rowIndex] = result;
        // this.studentFees[i].feeHeadList[j].feeItemList = [...this.studentFees[i].feeHeadList[j].feeItemList];
        // this.studentFees = [...this.studentFees];
        // setTimeout(()=>{
        //   this.handleResponse(this.studentFees);
        // }, 700)
        this.getStudentOutstandingFees();
      }
    });
  }

  deleteStudentFee(rowIndex: number, feeItem: FeeItem) {
    this.spinner.show();
    this.financeService.deleteStudentFee(feeItem?.studentFeeId).subscribe((fee: any) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
      this.getStudentOutstandingFees();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  makePayment(event, selectedData) {
    event.stopPropagation();
    const initialState = {
      studentProfileId: this.studentProfileId,
      studentFees: this.studentFees,
      selectedAcademicYear: this.academicYear,
      classroomId: this.classroomId,
      selectedStudentFee: selectedData
    };
    this.feeModalRef = this.modalService.show(MakePaymentComponent, { initialState, class: "modal-xl" });
    this.feeModalRef.content.onClose.subscribe(invoice => {
      window.open(invoice, '_blank');
      this.router.navigate(["..", "payment-history"], {
        relativeTo: this.activatedRoute,
      });
    });
  }

  payAll(event, selectedData) {
    event.stopPropagation();
    const initialState = {
      studentProfileId: this.studentProfileId,
      studentFees: this.studentFees,
      selectedAcademicYear: this.academicYear,
      classroomId: this.classroomId,
      selectedStudentFee: selectedData
    };
    this.feeModalRef = this.modalService.show(PayAllComponent, { initialState, class: "modal-xl" });
    this.feeModalRef.content.onClose.subscribe(invoice => {
      window.open(invoice, '_blank');
      this.router.navigate(["..", "payment-history"], {
        relativeTo: this.activatedRoute,
      });
    });
  }

  importFees() {
    const initialState = {
      student: this.student
    };
    this.feeModalRef = this.modalService.show(ImportStudentFeePopupComponent, { initialState, class: "modal-md" });
    this.feeModalRef.content.onClose.subscribe((categoryMapping: string) => {
      this.selectFees(categoryMapping);
    });
  }

  selectFees(categoryMapping: string) {
    const initialState = {
      selection: 'Import',
      feeCategory: categoryMapping,
      sourceClassroomId: this.student?.classroom?.classroomId,
      studentProfileId: this.studentProfileId
    };
    this.feeModalRef = this.modalService.show(SelectFeesCopiedPopupComponent, { initialState, class: "modal-xl" });
    this.feeModalRef.content.onClose.subscribe(result => {
      this.getStudentOutstandingFees();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
