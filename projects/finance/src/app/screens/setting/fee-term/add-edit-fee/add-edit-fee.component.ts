import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { FeeHead } from "models";
import { FinanceService } from "@finance-core";
import { MessageService } from "projects/common/src/lib";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-fee.component.html",
    styleUrls: ["add-edit-fee.component.scss"],
})
export class AddEditFeeComponent implements OnInit {
    feeData: FeeHead;
    feeHeadForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private financeService: FinanceService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.feeData.feeHeadSetupId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.feeHeadForm = this.formBuilder.group({
            headName: [null, [Validators.required]],
            isActive: [true],
            transportFlag: [false],
        });
    }

    private setFormData() {
        const feeData: any = { ...this.feeData };
        if (feeData.transportFlag == 'Y') {
            feeData.transportFlag = true;
        } else {
            feeData.transportFlag = false;
        }
        if (feeData.isActive == 'Y' || feeData.isActive) {
            feeData.isActive = true;
        } else {
            feeData.isActive = false;
        }
        this.feeHeadForm.patchValue(feeData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.feeHeadForm.invalid) {
            return;
        }
        const formValue = this.feeHeadForm.value;
        const data = Object.assign(this.feeData || {}, formValue, {
            isActive: formValue.isActive ? "Y" : "N",
            transportFlag: formValue.transportFlag ? "Y" : "N"
        });

        delete data.termsList;
        const feeCall = this.isEdit ? this.financeService.updateFeeHeads(data) : this.financeService.addFeeHeads(data);
        this.spinner.show();
        feeCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                this.error =  error?.error?.message;
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            }
        );
    }
}
