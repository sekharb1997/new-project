import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { PaymentGateway, FeeHead } from "models";
import { FinanceService } from "@finance-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-merchant-popup.component.html",
    styleUrls: ["add-edit-merchant-popup.component.scss"],
})
export class AddEditMerchantPopupComponent implements OnInit {

    merchantData: any;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    isEditMode: boolean;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private financeService: FinanceService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEditMode = this.merchantData?.id ? true : false;
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            merchantId: [null, [Validators.required]]
        });
    }

    private setFormData() {
        this.frmRequest.patchValue({
            merchantId: this.merchantData?.merchantId
        });
    }


    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }


    save() {
        this.isFormSubmitted = true;
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        if (this.isEditMode) {
            formValue.id = this.merchantData.id;
        }
        const feedbackRequestCall = this.isEditMode
            ? this.financeService.updateMerchant(formValue)
            : this.financeService.saveMerchant(formValue);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
