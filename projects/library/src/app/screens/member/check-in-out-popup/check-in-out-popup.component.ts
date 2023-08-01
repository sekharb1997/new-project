import { Component } from '@angular/core';
import { MemberPunch } from 'models';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MemberService, } from '@library-core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, DefaultDateOption } from 'projects/common/src/public-api';

@Component({
    templateUrl: './check-in-out-popup.component.html',
    styleUrls: ['check-in-out-popup.component.scss']
})

export class MemberCheckInOutPopupComponent {

    checkInData: MemberPunch;
    onClose: Subject<boolean> = new Subject();
    frmCheckIn: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;

    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private memberService: MemberService) {
        this.createForm();
    }

    ngOnInit() {
        if (this.isEditMode) {
            this.frmCheckIn.controls['date'].disable();
            this.frmCheckIn.controls['checkInTime'].disable();
            this.frmCheckIn.controls['checkOutTime'].setValidators([Validators.required]);
            this.setFormData();
        }
    }

    private createForm() {
        this.frmCheckIn = this.formBuilder.group({
            date: [new Date(), [Validators.required]],
            checkInTime: [DateUtility.dateToString(new Date(), 'HH:mm'), [Validators.required]],
            checkOutTime: [null, []],
        })
    }

    private setFormData() {
        const checkInData: any = { ...this.checkInData };
        if (checkInData.date) {
            checkInData.date = DateUtility.stringToDate(checkInData.date);
        }
        if (checkInData.checkInTime) {
            checkInData.checkInTime = DateUtility.serverTimeToApp(checkInData.checkInTime);
            checkInData.checkOutTime = DateUtility.dateToString(new Date(), 'HH:mm');
        }
        this.frmCheckIn.patchValue(checkInData);
    }

    close() {
        this.bsModalRef.hide();
    }

    private checkin(item: { [key: string]: string }) {
        this.memberService.checkedIn(this.checkInData.member.memberId, item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    private checkout(item: { [key: string]: string }) {
        this.memberService.checkedOut(this.checkInData.member.memberId, item).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmCheckIn.invalid) {
            return;
        }
        const formValue = this.frmCheckIn.value;
        if (this.isEditMode) {
            this.checkout({
                date: this.checkInData.date,
                time: DateUtility.appTimeToServer(formValue.checkOutTime)
            });
        } else {
            this.checkin({
                date: DateUtility.dateToString(formValue.date),
                time: DateUtility.appTimeToServer(formValue.checkInTime)
            });
        }
    }
}
