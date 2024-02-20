import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { FeeHead } from "models";
import { FinanceService } from "@finance-core";
import { LookupService } from "projects/common/src/public-api";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-fee-head-popup.component.html",
    styleUrls: ["add-edit-fee-head-popup.component.scss"],
})
export class AddEditFeeHeadPopupComponent implements OnInit {

    feeHeadData: any;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    feeHeadsList: FeeHead[] = [];
    isEditMode: boolean;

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
        this.isEditMode = this.feeHeadData?.id ? true : false;
        this.getFeeHeads();
        if (this.isEditMode) {
            this.setFormData();
        } else {
            this.setProductId();
        }
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            productId: [null, [Validators.required]],
            feeHeadName: [null, [Validators.required]]
        });
    }

    private setProductId() {
        this.frmRequest.patchValue({
            productId: this.feeHeadData?.productId
        });
    }

    private setFormData() {
        this.frmRequest.patchValue(this.feeHeadData);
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
            formValue.id = this.feeHeadData?.id;
        }
        formValue.feeHeadId = this.getFeeHeadIdByName(formValue?.feeHeadName);
        const feedbackRequestCall = this.isEditMode
            ? this.financeService.updateFeeHeadConfig(formValue)
            : this.financeService.saveFeeHeadConfig(formValue);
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

    private getFeeHeadIdByName(feeHeadName: string) {
        return this.feeHeadsList?.find(feeHead => feeHead?.headName === feeHeadName)?.feeHeadSetupId;
    }
}
