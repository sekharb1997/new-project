import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { AddEditPurchasesComponent } from '../add-edit/add-edit.component';
import * as moment from 'moment';
import { PurchasePaymentService } from 'projects/finance/src/app/core/service/purchase-payment.service';
import { RoleService, CommonConstant } from 'projects/common/src/lib';
import { AddEditPaymentsComponent } from '../../payments/add-edit/add-edit.component';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
    selector: 'app-purchases',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class PurchasesComponent implements OnInit {
    @Input() supplierId: number;
    @Output() dateSelection = new EventEmitter();
    purchasesForm: FormGroup;
    purchaseData: any = [];
    purchaseModalRef: BsModalRef;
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

    constructor(private purchasePaymentService: PurchasePaymentService, private toastr: ToastrService,
        private modalService: BsModalService, private spinner: NgxSpinnerService, private formBuilder: FormBuilder,
        private roleService: RoleService) {
        this.purchasesForm = this.formBuilder.group({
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
        this.purchaseData = [];
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.get();
    }

    setDate = () => {
        const date = {
            start: this.purchasesForm.value['startDate'],
            end: this.purchasesForm.value['endDate']
        };
        this.dateSelection.emit(date);
    }

    filter() {
        this.purchaseData = [];
        this.size = 10;
        this.page = 0;
        this.selectedPageSize = 10;
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.get();
    }

    get() {
        this.purchaseData = [];
        if (this.purchasesForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }
        if (this.purchasesForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }
        if (this.purchasesForm.value['startDate'] != null && this.purchasesForm.value['endDate'] != null) {
            if (this.purchasesForm.value['startDate'] > this.purchasesForm.value['endDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }
        const searchParams = {
            fromDate: this.purchasesForm.value['startDate'] ? moment(this.purchasesForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
            toDate: this.purchasesForm.value['endDate'] ? moment(this.purchasesForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            size: 10,
            page: this.search.page ?? 0
        };

        this.spinner.show();
        this.purchasePaymentService.getPurchases(searchParams, this.supplierId).subscribe((res: any) => {
            this.spinner.hide();
            if (res && res.content) {
                this.total = res.totalElements;
                this.purchaseData = res['content'];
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
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.purchaseData = [];
            }
        });
    }

    deletePurchses(rowIndex: number, purchaseId: number) {
        this.purchasePaymentService.removeByParams({ purchaseId: purchaseId }).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.purchaseData.splice(rowIndex, 1);
        });
    }

    addEditPurchases(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const purchaseData = this.purchaseData[rowIndex];
            purchaseData['supplierId'] = this.supplierId;
            initialState = {
                purchaseData: { ...purchaseData },
            };
        } else {
            const purchaseData = { supplierId: this.supplierId };
            initialState = {
                purchaseData: { ...purchaseData },
            };
        }

        this.purchaseModalRef = this.modalService.show(AddEditPurchasesComponent, { initialState, class: "modal-lg" });
        this.purchaseModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    makePayment(row) {
        let initialState;
        const paymentData = { supplierId: this.supplierId, purchaseId: row.purchaseId, amount: row.amount, itemType: row.itemType, dueAmount: row.dueAmount, makePayment: true };
        initialState = {
            paymentData: { ...paymentData },
        };

        this.paymentModalRef = this.modalService.show(AddEditPaymentsComponent, { initialState, class: "modal-lg" });
        this.paymentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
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
}
