import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription, LookupCategory } from 'models';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { SubscriptionsService } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, DefaultDateOption } from 'projects/common/src/public-api';

@Component({
    templateUrl: './add-edit-subscription-popup.component.html',
    styleUrls: ['add-edit-subscription-popup.component.scss']
})

export class AddEditSubscriptionPopupComponent implements OnInit {

    subscription: Subscription;
    onClose: Subject<boolean> = new Subject();
    frmSubscription: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    lookupCategory: any = LookupCategory;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private subscriptionsService: SubscriptionsService) {
        this.createForm();
    }

    ngOnInit() {
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmSubscription = this.formBuilder.group({
            planName: [null, [Validators.required]],
            features: [null, [Validators.required]],
            startDate: [new Date(), [Validators.required]],
            expiryDate: [null, [Validators.required]],
            subscriptionAmount: [0, [Validators.min(0)]]
        })
    }

    private setFormData() {
        const subscription: any = { ...this.subscription };
        if (subscription.startDate) {
            subscription.startDate = DateUtility.stringToDate(subscription.startDate);
        }
        if (subscription.expiryDate) {
            subscription.expiryDate = DateUtility.stringToDate(subscription.expiryDate);
        }
        this.frmSubscription.patchValue(subscription);
    }

    close() {
        this.bsModalRef.hide();
    }

    private create(item: Subscription) {
        this.subscriptionsService.add(item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    private update(item: Subscription) {
        this.subscriptionsService.update(this.subscription.id, item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmSubscription.invalid) {
            return;
        }
        const formValue = this.frmSubscription.value;
        const subscription = Object.assign(this.subscription || {}, formValue, {
            startDate: DateUtility.dateToString(formValue.startDate),
            expiryDate: DateUtility.dateToString(formValue.expiryDate)

        })
        if (this.isEditMode) {
            this.update(subscription);
        } else {
            this.create(subscription);
        }
    }

}
