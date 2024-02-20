import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { PaymentGateway, FeeHead } from "models";
import { FinanceService } from "@finance-core";
import { LookupService } from "projects/common/src/public-api";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-product-id-popup.component.html",
    styleUrls: ["add-edit-product-id-popup.component.scss"],
})
export class AddEditProductIdPopupComponent implements OnInit {

    paymentIdData: any;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    feeHeadsList: FeeHead[] = [];
    isEditMode: boolean;
    selectedHead: FeeHead;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private financeService: FinanceService,
        private lookupService: LookupService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEditMode = this.paymentIdData?.id ? true : false;
        this.getFeeHeads();
        if (this.isEditMode) {
            this.setFormData();
        } else {
            this.setMerchantId();
        }
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            productId: [null, [Validators.required]],
            merchantId: [null, [Validators.required]]
        });
    }

    private setMerchantId() {
        this.frmRequest.patchValue({
            merchantId: this.paymentIdData?.merchantId
        });
    }

    private setFormData() {
        this.frmRequest.patchValue(this.paymentIdData);
    }


    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }


    save() {
        debugger;
        this.isFormSubmitted = true;
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        if (this.isEditMode) {
            formValue.id = this.paymentIdData?.id;
        }
        const feedbackRequestCall = this.isEditMode
            ? this.financeService.updateProductConfig(formValue)
            : this.financeService.saveProductConfig(formValue);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }

    private getFeeHeads() {
        this.lookupService.getFeeHeads({}).subscribe((response) => {
            response.map((x) => (x.isActive = x.isActive === "Y"));
            this.feeHeadsList = [...response];
        });
    }
}
