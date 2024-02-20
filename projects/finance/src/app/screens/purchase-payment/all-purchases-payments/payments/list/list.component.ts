import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonConstant, RoleService } from 'projects/common/src/lib';
import { PurchasePaymentService } from 'projects/finance/src/app/core/service/purchase-payment.service';
import { AddEditPaymentsComponent } from '../add-edit/add-edit.component';

@Component({
    selector: 'app-payments',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class PaymentsComponent implements OnInit {
    @Input() supplierId: number;
    @Output() dateSelection = new EventEmitter();
    paymentForm: FormGroup;
    paymentData: any = [];
    paymentModalRef: BsModalRef;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    search: { [key: string]: any } = {
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    total: number;
    size: number;
    page: number;
    
    constructor(
        private purchasePaymentService: PurchasePaymentService,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private roleService: RoleService
    ) {
        this.paymentForm = this.formBuilder.group({
            startDate: [moment(new Date()).subtract(1, 'months').format('DD-MMM-YYYY'), [Validators.required]],
            endDate: [new Date(), [Validators.required]]
        });
    }

    ngOnInit() {
        this.get();
    }

    ngOnChanges(): void {
        this.get();
    }

    selectedPageChange = (): void => {
        this.paymentData = [];
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.get();
    }

    setDate = () => {
        const date = {
            start: this.paymentForm.value['startDate'],
            end: this.paymentForm.value['endDate']
        };
        this.dateSelection.emit(date);
    }

    filter() {
        this.paymentData = [];
        this.size = 10;
        this.page = 0;
        this.selectedPageSize = 10;
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.get();
    }

    get() {
        this.paymentData = [];
        if (this.paymentForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }
        if (this.paymentForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }
        if (this.paymentForm.value['startDate'] != null && this.paymentForm.value['endDate'] != null) {
            if (this.paymentForm.value['startDate'] > this.paymentForm.value['endDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }
        let searchParams = {
            supplierId: this.supplierId,
            fromDate: this.paymentForm.value['startDate'] ? moment(this.paymentForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
            toDate: this.paymentForm.value['endDate'] ? moment(this.paymentForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            size: 10,
            page: this.search.page ?? 0
        };
        this.spinner.show();
        this.purchasePaymentService.getPayments(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.total = res.totalElements;
            this.paymentData = res['content'];
            this.size = res.size;
            this.page = res.number;
            const responseLength = res.content.length;
            if (responseLength === (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
        }, () => {
            this.spinner.hide();
        });
    }

    deletePayments(rowIndex: number, paymentId: number) {
        this.purchasePaymentService.deletePayment(paymentId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.get();
        });
    }

    addEditPayments(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const paymentData = this.paymentData[rowIndex];
            initialState = {
                paymentData: { ...paymentData, makePayment: false },
            };
        } else {
            const paymentData = { supplierId: this.supplierId, makePayment: false };
            initialState = {
                paymentData: { ...paymentData },
            };
        }

        this.paymentModalRef = this.modalService.show(AddEditPaymentsComponent, { initialState, class: "modal-lg" });
        this.paymentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.get();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
