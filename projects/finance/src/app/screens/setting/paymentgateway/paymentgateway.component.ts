import { Component, Output, EventEmitter } from "@angular/core";
import {
    CommonConstant, LookupService,
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { PaymentGateway, FeeHead } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditPayGatewayPopupComponent } from './add-edit-popup/add-edit-popup.component';
import { FinanceService } from "@finance-core";
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";
@Component({
    templateUrl: "./paymentgateway.component.html",
    styleUrls: ["paymentgateway.component.scss"],
})
export class PaymentGatewayComponent {
    title: string = "PaymentGateway";
    paymentGatewayData: PaymentGateway[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "rollNbr",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    modalRef: BsModalRef;
    feeHeadsList: FeeHead[] = [];
    showNote = true;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private financeService: FinanceService,
        private lookupService: LookupService,
        private roleService: RoleService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.getFeeHeads();
        this.getPaymentGateway();
    }

    private getPaymentGateway() {
        this.loading = true;
        this.spinner.show();
        this.financeService.getPaymentGateway().subscribe(
            (result) => {
                if (result) {
                    this.paymentGatewayData = result;
                    this.total = result.length;
                }
                this.loading = false;
                this.spinner.hide();
            },
            () => {
                this.loading = false;
                this.spinner.hide();
            }
        );
    }

    private getFeeHeads() {
        this.lookupService.getFeeHeads(null).subscribe((response) => {
            response.map((x) => (x.isActive = x.isActive === "Y"));
            this.feeHeadsList = [...response];
        });
    }

    addEditRequest(rowIndex?: number) {
        const paymentGatewayRequestData = this.paymentGatewayData[rowIndex];
        const initialState = {
            paymentGatewayRequestData: { ...paymentGatewayRequestData },
            feeHeadsList: this.feeHeadsList
        };
        this.modalRef = this.modalService.show(AddEditPayGatewayPopupComponent, { initialState });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getPaymentGateway();
            }
        });
    }

    deleteRequest(index: number, id: number) {
        this.loading = true;
        this.financeService.deletePaymentGateway(id).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getPaymentGateway();
            },
            () => (this.loading = false)
        );
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getPaymentGateway();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
