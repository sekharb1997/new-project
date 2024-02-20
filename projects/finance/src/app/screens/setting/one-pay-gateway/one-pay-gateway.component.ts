import { Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";
import { AddEditMerchantPopupComponent } from "./add-edit-merchant-popup/add-edit-merchant-popup.component";
import { AddEditProductIdPopupComponent } from "./add-edit-product-id-popup/add-edit-product-id-popup.component";
import { FinanceService } from "../../../core/service";
import { Merchant } from "projects/model/Merchant";
import { AddEditFeeHeadPopupComponent } from "./add-edit-fee-head-popup/add-edit-fee-head-popup.component";

@Component({
    templateUrl: "./one-pay-gateway.component.html",
    styleUrls: ["one-pay-gateway.component.scss"],
})
export class OnePayGatewayComponent implements OnInit {
    selectedMerchant: Merchant;
    merchants: Merchant[] = [];
    classModalRef: BsModalRef;

    constructor(
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private toastr: ToastrService,
        private financeService: FinanceService) {
    }

    ngOnInit() {
        this.getMerchants();
    }

    getMerchants() {
        this.spinner.show();
        this.financeService.getAllOnepayConfig().subscribe((response: Merchant[]) => {
            this.spinner.hide();
            this.merchants = response;
            this.selectedMerchant = null;
        }, err => {
            this.spinner.hide();
            this.merchants = [];
        });
    }

    getProductConfigById() {
        if (this.selectedMerchant) {
            this.spinner.show();
        this.financeService.getProductConfigById(this.selectedMerchant.merchantId).subscribe((response: any[]) => {
            this.spinner.hide();
            this.selectedMerchant.productIdList = response;
            this.selectedMerchant.selectedProduct = null;
        }, err => {
            this.spinner.hide();
            this.merchants = [];
        });
        }
    }

    getFeeHeadById() {
        if (this.selectedMerchant.selectedProduct) {
            this.spinner.show();
            this.financeService.getFeeHeadById(this.selectedMerchant.selectedProduct?.productId).subscribe((response: any[]) => {
                this.spinner.hide();
                this.selectedMerchant.selectedProduct.feeHeads = response ? response : [];
            }, err => {
                this.spinner.hide();
                this.merchants = [];
            });
        }
    }

    private addEditMerchant(initialState) {
        const classModalRef = this.modalService.show(AddEditMerchantPopupComponent, { initialState });
        classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                setTimeout(()=> {
                    this.getMerchants();
                }, 300);
            }
        });
    }

    private addEditProductId(initialState) {
        this.classModalRef = this.modalService.show(AddEditProductIdPopupComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                setTimeout(()=> {
                    this.getProductConfigById();
                }, 300);
            }
        });
    }

    private addEditFeeHead(initialState) {
        this.classModalRef = this.modalService.show(AddEditFeeHeadPopupComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                setTimeout(()=> {
                    this.getFeeHeadById();
                }, 300);
            }
        });
    }
    

    addMerchant() {
        const initialState = {};
        this.addEditMerchant(initialState);
    }

    addProductId() {
        const initialState = {
            paymentIdData: {
                merchantId: this.selectedMerchant.merchantId
            }
        };
        this.addEditProductId(initialState);
    }

    addFeeHead() {
        const initialState = {
            feeHeadData: {
                productId: this.selectedMerchant.selectedProduct?.productId
            }
        };
        this.addEditFeeHead(initialState);
    }

    editMerchant(merchant) {
        const initialState = {
            merchantData: merchant,
            isEditMode: true
        };
        // this.initialClassModal(initialState);
        this.addEditMerchant(initialState);
    }

    editProductId(product) {
        const initialState = {
            paymentIdData: {
                isEditMode: true,
                merchantId: this.selectedMerchant.merchantId,
                productId: product?.productId,
                id: product?.id
            }
        };
        this.addEditProductId(initialState);
    }

    editFeeHead(feeHead) {
        const initialState = {
            feeHeadData: feeHead
        };
        this.addEditFeeHead(initialState);
    }

    onMerchantClick(data) {
        this.selectedMerchant = data;
        this.getProductConfigById();
    }

    onProductIdClick(data) {
        this.selectedMerchant.selectedProduct = data;
        this.getFeeHeadById();
    }

    deleteMerchant(id: any) {
        this.spinner.show();
        this.financeService.deleteMerchant(id).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getMerchants();
            this.spinner.hide();
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    deleteProductId(id: any) {
        this.spinner.show();
        this.financeService.deleteProductConfig(id).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getMerchants();
            this.spinner.hide();
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    deleteFeeHead(id: any) {
        this.spinner.show();
        this.financeService.deleteFeeHeadConfig(id).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getFeeHeadById();
            this.spinner.hide();
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
