import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { PaymentGateway, FeeHead } from "models";
import { FinanceService } from "@finance-core";

@Component({
    templateUrl: "./add-edit-popup.component.html",
    styleUrls: ["add-edit-popup.component.scss"],
})
export class AddEditPayGatewayPopupComponent implements OnInit {

    paymentGatewayRequestData: PaymentGateway;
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
        private financeService: FinanceService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEditMode = this.paymentGatewayRequestData.id ? true : false;
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            merchantId: [null, [Validators.required]],
            headName: [null, [Validators.required]],
            merchantKey: [null, [Validators.required]],
            salt: [null, [Validators.required]],
            authHeader: [null, [Validators.required]],
            feeHead: this.formBuilder.group({
                headName: ["", [Validators.required]],
                feeHeadSetupId: [null]
            })
        });
    }

    get feeHeadControl() {
        return this.frmRequest.controls["feeHead"] as FormGroup;
    }

    fieldChanged($event) {
        if ($event && $event !== 'undefined') {
            this.selectedHead = $event; 
            this.feeHeadControl.get('feeHeadSetupId').setValue($event.feeHeadSetupId);
            this.feeHeadControl.get('headName').setValue($event.headName);
        }
    }

    private setFormData() {
        const paymentGatewayRequestData: any = { ...this.paymentGatewayRequestData };
        if (paymentGatewayRequestData.feeHeadSetupId) {
            this.feeHeadControl.get('feeHeadSetupId').setValue(paymentGatewayRequestData.feeHeadSetupId);
            this.feeHeadControl.get('headName').setValue(paymentGatewayRequestData.headName);
        }
        this.frmRequest.patchValue(paymentGatewayRequestData);
    }


    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }


    save(modal: any) {
        this.isFormSubmitted = true;
        console.log(this.frmRequest)
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        const paymentGatewayRequestData: PaymentGateway = Object.assign(this.paymentGatewayRequestData, formValue, {
            feeHeadSetupId: this.feeHeadControl.value['feeHeadSetupId']
        });
        const feedbackRequestCall = this.isEditMode
            ? this.financeService.updatePaymentGateway(paymentGatewayRequestData)
            : this.financeService.addPaymentGateway(paymentGatewayRequestData);
        feedbackRequestCall.subscribe(() => {
            modal.fire();
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
