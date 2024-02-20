import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { AddEditPaymentHistoryComponent } from '../add-edit/add-edit.component';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { PaymentHisotryService } from '@finance-core';
import { RoleService } from 'projects/common/src/lib';
import { CommonConstant } from '@academic-core';
import { PaymentHistoryMyProfileService } from 'projects/finance/src/app/core/service/payment-myprofile-history.service';

@Component({
    selector: 'payment-history',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class PaymentHisotryComponent implements OnInit {
    employeeProfileId: number;
    employeeName: string;
    paymentData: any = [];
    paymentHistoryModalRef: BsModalRef;
    paymentHistoryForm: FormGroup;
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
    size: number;
    page: number;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    total: number;

    constructor(
        private paymentHisotryService: PaymentHistoryMyProfileService,
        private activatedRoute: ActivatedRoute,
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private roleService: RoleService
    ) {
        this.paymentHistoryForm = this.formBuilder.group({
            startDate: [moment(new Date()).subtract(1, 'months').format('DD-MMM-YYYY'), [Validators.required]],
            endDate: [new Date(), [Validators.required]]
        });
    }

    ngOnInit() {
        this.employeeProfileId = this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId;
        this.employeeName = this.activatedRoute.snapshot.parent.data.employeeData.firstName + ' ' + this.activatedRoute.snapshot.parent.data.employeeData.lastName;
        this.get();
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.get();
    }

    selectedPageChange = (): void => {
        this.paymentData = [];
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.get();
    }

    get() {
        this.paymentData = [];
        if (this.paymentHistoryForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }
        if (this.paymentHistoryForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }
        if (this.paymentHistoryForm.value['startDate'] != null && this.paymentHistoryForm.value['endDate'] != null) {
            if (this.paymentHistoryForm.value['startDate'] > this.paymentHistoryForm.value['endDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }
        let searchParams = {
            employeeProfileId: this.employeeProfileId,
            startDate: this.paymentHistoryForm.value['startDate'] ? moment(this.paymentHistoryForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
            endDate: this.paymentHistoryForm.value['endDate'] ? moment(this.paymentHistoryForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            size: 10,
            page: this.search.page ?? 0
        };
        this.spinner.show();
        this.paymentHisotryService.get(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.paymentData = res.content;
            this.total = res.totalElements;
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
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.paymentData = [];
            }
        });
    }

    cancelSalaryPayment(rowIndex: number, salaryPaymentId: number) {
        this.paymentHisotryService.removeByParams({ salaryPaymentId: salaryPaymentId }).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.get();
        });
    }

    addEditPaymentHistory(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const paymentData = this.paymentData[rowIndex];
            paymentData['employeeProfileId'] = this.employeeProfileId;
            paymentData['employeeName'] = this.employeeName;
            initialState = {
                paymentHistoryData: { ...paymentData },
            };
        } else {
            const paymentData = { employeeProfileId: this.employeeProfileId, employeeName: this.employeeName };
            initialState = {
                paymentHistoryData: { ...paymentData },
            };
        }

        this.paymentHistoryModalRef = this.modalService.show(AddEditPaymentHistoryComponent, { initialState, class: "modal-lg" });
        this.paymentHistoryModalRef.content.onClose.subscribe((result) => {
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
        return true;
        //return this.roleService.securityRights(group);
    }
}
