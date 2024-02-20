import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { Concession, FeeHead } from "models";
import { FinanceService } from "@finance-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-popup.component.html",
    styleUrls: ["add-edit-popup.component.scss"],
})
export class AddEditConcessionkPopupComponent implements OnInit {

    concessionRequestData: Concession;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    feeHeadsList: FeeHead[] = [];
    isEditMode: boolean;
    isConcession: boolean = true;
    isPercentage = false;
    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private financeService: FinanceService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEditMode = this.concessionRequestData.concessionId ? true : false;
        if (this.isEditMode) {
            this.setFormData();
        }
        this.selectAllForDropdownItems(this.feeHeadsList);
    }

    selectAllForDropdownItems(items: any[]) {
        let allSelect = items => {
            items.forEach(element => {
                element['selectedAllGroup'] = 'selectedAllGroup';
            });
        };

        allSelect(items);
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            concessionCode: [null, [Validators.required]],
            concession: ['Percentage', [Validators.required, Validators.max(100)]],
            concessionPercentage: [null],
            concessionAmount: [null],
            feeHeadList: [null, [Validators.required]]
        });
    }

    onConcessionChange(event) {
        if (event === 'Amount') {
            this.isConcession = false;
            this.frmRequest.get('concessionPercentage').setValue(null);
        } else {
            this.isConcession = true;
            this.frmRequest.get('concessionAmount').setValue(null);
        }
    }

    private setFormData() {
        const concessionRequestData: any = { ...this.concessionRequestData };
        if (concessionRequestData.concessionPercentage) {
            this.frmRequest.get('concession').setValue('Percentage');
            this.isConcession = true;
        }
        if (concessionRequestData.concessionAmount) {
            this.frmRequest.get('concession').setValue('Amount');
            this.isConcession = false;
        }
        this.frmRequest.patchValue(concessionRequestData);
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
        if (formValue.concession === 'Amount') {
            if (formValue.concessionAmount == null || formValue.concessionAmount == '') {
                this.toastr.error('Please enter concession amount');
                return;
            }
        }
        if (formValue.concession === 'Percentage') {
            if (formValue.concessionPercentage == null || formValue.concessionPercentage == '') {
                this.toastr.error('Please enter concession percentage');
                return;
            }
            if (formValue.concessionPercentage != null && formValue.concessionPercentage != '') {
                if (formValue.concessionPercentage > 100) {
                    this.isPercentage = true;
                    return;
                }
            }
        }
        const concessionRequestData: Concession = Object.assign(this.concessionRequestData, formValue);
        const feedbackRequestCall = this.isEditMode
            ? this.financeService.updateConcession(concessionRequestData)
            : this.financeService.addConcession(concessionRequestData);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
