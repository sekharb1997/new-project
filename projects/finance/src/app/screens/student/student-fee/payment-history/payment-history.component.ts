import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FinanceService } from '@finance-core';
import { FeePayment, Student } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { MakePaymentComponent } from '../make-payment/make-payment.component';

@Component({
  selector: 'app-payment-history',
  templateUrl: './payment-history.component.html',
  styleUrls: ['./payment-history.component.scss']
})
export class PaymentHistoryComponent implements OnInit {

  feePayments: FeePayment[] = [];
  studentProfileId: number;
  feeModalRef: BsModalRef;
  invoice: any;

  classroomId: number;
  academicYear: any;
  currAcademicYear: any;
  classrooms: any = [];
  onFilterChange = false;

  constructor(
    private financeService: FinanceService,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private modalService: BsModalService,
    private roleService: RoleService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.getCurrentAcademicYear();
    const data: Student = this.activatedRoute.snapshot.parent.data.studentData;
    if (data) {
      this.studentProfileId = data.studentProfileId;
    }
    this.getClassrooms();
  }

  getCurrentAcademicYear() {
    this.financeService.getCurrentAcademicYear().subscribe(res=> {
      if (res) {
        this.currAcademicYear = res['academicYear'];
      }
    });
  }

  getStudentFeePaymentHistory() {
    this.onFilterChange = false;
    const params = {
      studentProfileId: this.studentProfileId,
      academicYear: this.academicYear
    }
    this.spinner.show();
    this.financeService.getStudentFeePaymentHistory(params).subscribe((feePayments: FeePayment[]) => {
      this.handleResponse(feePayments);
      this.spinner.hide();
    },
      error => {
        this.handleResponse([]);
        this.feePayments = [];
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private handleResponse(feePayments: FeePayment[]) {
    this.feePayments = feePayments;
    this.calculatePaidAmount();
  }

  private calculatePaidAmount() {
    if (Array.isArray(this.feePayments)) {
      for (const feePayment of this.feePayments) {
        feePayment.paidAmount = 0;
        if (Array.isArray(feePayment?.paymentsList)) {
          for (const payment of feePayment?.paymentsList) {
            feePayment.paidAmount += payment?.paymentAmount || 0;
          }
        }
      }
    }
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
          this.getStudentFeePaymentHistory();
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
    this.cd.detectChanges();
  }

  cancelStudentFeePayment(event, invoiceNumber: number) {
    event.stopPropagation();
    Swal.fire({
      title: 'Are you sure to cancel this payment?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, cancel it!',
      allowOutsideClick: false
    }).then((result) => {
      if (result.isConfirmed) {
        this.spinner.show();
        this.financeService.cancelStudentFeePayment(invoiceNumber).subscribe((link: any) => {
          this.invoice = link.invoice;
          if (this.invoice) {
            window.open(this.invoice, '_blank');
          }
          this.getStudentFeePaymentHistory();
          this.spinner.hide();
        },
          error => {
            this.spinner.hide();
            this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
          });
      }
    })
  }

  getFeeReceipt(event, invoiceNumber) {
    event.stopPropagation();
    this.spinner.show();
    this.financeService.getFeeReceipt(invoiceNumber).subscribe((link: any) => {
      window.open(link.url, '_blank');
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  editPaymentDetails(event, feePayment: FeePayment) {
    event.stopPropagation();
    const initialState = {
      studentProfileId: this.studentProfileId,
      feePayment
    };
    this.feeModalRef = this.modalService.show(MakePaymentComponent, { initialState, class: "modal-xl" });
    this.feeModalRef.content.onClose.subscribe(invoice => {
      window.open(invoice, '_blank');
      this.getStudentFeePaymentHistory();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
