import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { PurchaseService } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { Purchase, LookupCategory } from 'models';
import { DefaultDateOption, DateUtility } from 'projects/common/src/public-api';

@Component({
    templateUrl: './add-edit-purchase-popup.component.html',
    styleUrls: ['add-edit-purchase-popup.component.scss']
})

export class AddEditPurchasePopupComponent implements OnInit {

    purchase: Purchase;
    onClose: Subject<boolean> = new Subject();
    frmPurchase: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    lookupCategory: any = LookupCategory;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private purchaseService: PurchaseService) {
        this.createForm();
    }

    ngOnInit() {
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmPurchase = this.formBuilder.group({
            purchaseDate: [new Date(), [Validators.required]],
            supplier: [null, [Validators.required]],
            remarks: ['', []],
            quantity: [null, [Validators.required, Validators.min(0)]],
            price: [0, [Validators.required, Validators.min(0)]]
        })
    }

    private setFormData() {
        const purchase: any = { ...this.purchase };
        if (purchase.purchaseDate) {
            purchase.purchaseDate = DateUtility.stringToDate(purchase.purchaseDate);
        }
        this.frmPurchase.patchValue(purchase);
    }

    close() {
        this.bsModalRef.hide();
    }

    private create(item: Purchase) {
        this.purchaseService.add(item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    private update(item: Purchase) {
        this.purchaseService.update(this.purchase.id, item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmPurchase.invalid) {
            return;
        }
        const formValue = this.frmPurchase.value;
        const subscription = Object.assign(this.purchase || {}, formValue, {
            purchaseDate: DateUtility.dateToString(formValue.purchaseDate),
        })
        if (this.isEditMode) {
            this.update(subscription);
        } else {
            this.create(subscription);
        }
    }

}
