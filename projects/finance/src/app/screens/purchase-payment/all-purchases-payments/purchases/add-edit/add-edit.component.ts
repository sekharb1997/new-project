import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory, PurchaseData } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility, LookupService } from "projects/common/src/public-api";
import { PurchasePaymentService } from 'projects/finance/src/app/core/service/purchase-payment.service';
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditPurchasesComponent implements OnInit {
    purchasesForm: FormGroup;
    lookupCategory: any = LookupCategory;
    isFormSubmitted: boolean;
    purchaseData: PurchaseData;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    isEdit: boolean;
    error: string;
    purchaseTypes: any[] = [];

    constructor(private purchasePaymentService: PurchasePaymentService, private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef, private toastr: ToastrService,
        private lookupService: LookupService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.purchaseData.purchaseId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
        this.getLookUpData();
    }

    private createForm() {
        this.purchasesForm = this.formBuilder.group({
            itemType: [null, [Validators.required]],
            amount: ['', [Validators.required, Validators.min(1)]],
            dueAmount: [{ value: '', disabled: true }],
            description: [''],
            purchaseDate: [new Date(), [Validators.required]],
            purchaseId: [null]
        });
    }

    private setFormData() {
        const listData: any = { ...this.purchaseData };
        if (listData.purchaseDate) {
            listData.purchaseDate = DateUtility.stringToDate(listData.purchaseDate);
        }
        this.purchasesForm.patchValue(listData);
    }

    checkDueAmount(amount) {
        if (amount && amount != null) {
            if (parseInt(amount) > this.purchaseData.dueAmount) {
                this.toastr.error('Amount should not be greater than due amount');
            }
        }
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
        if (this.purchasesForm.invalid) {
            return;
        }
        const formValue = this.purchasesForm.value;
        // if (formValue.amount && formValue.amount != null) {
        //     if (parseInt(formValue.amount) > this.purchaseData.dueAmount) {
        //         this.toastr.error('Amount should not be greater than due amount');
        //         return;
        //     }
        // }
        const purchasesData: PurchaseData = Object.assign(formValue, {
            dueAmount: this.purchasesForm.controls['dueAmount'].value,
            purchaseDate: moment(formValue.purchaseDate).format('YYYY-MM-DD'),
            supplier: {
                supplierId: this.purchaseData.supplierId
            }
        });
        const purchasesCall = this.isEdit
            ? this.purchasePaymentService.update(null, purchasesData)
            : this.purchasePaymentService.add(purchasesData);
        purchasesCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }

    getLookUpData() {
        this.lookupService.lookup(LookupCategory.PURCHASE_ITEM).subscribe((x) => {
            this.purchaseTypes = x;
        });
    }
}
