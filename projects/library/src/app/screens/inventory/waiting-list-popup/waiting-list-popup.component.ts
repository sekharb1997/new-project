import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { MemberSearchResult, WaitingList } from 'models';
import { Subject, Observable, concat, of } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MemberService, WaitingListService } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter } from 'rxjs/operators';
import { DateUtility, DefaultDateOption, } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './waiting-list-popup.component.html',
    styleUrls: ['waiting-list-popup.component.scss']
})

export class WaitingListPopupComponent implements OnInit {

    bookId: number;
    onClose: Subject<boolean> = new Subject();
    frmWaitingList: FormGroup;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    member$: Observable<MemberSearchResult[]>;
    memberLoading = false;
    memberInput$ = new Subject<string>();
    error: string;
    waitingList: WaitingList;
    isEditMode: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef, private memberService: MemberService,
        private waitinglistService: WaitingListService,private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.loadMember();
        this.setFormData();
    }

    private createForm() {
        this.frmWaitingList = this.formBuilder.group({
            entryDate: [new Date(), [Validators.required]],
            fulfilledDate: [null, []],
            member: this.formBuilder.group({
                memberId: [null, [Validators.required]]
            })
        })
    }

    get memberGroup(): FormGroup {
        return this.frmWaitingList.get('member') as FormGroup;
    }

    private loadMember() {
        this.member$ = concat(
            of([]), // default items
            this.memberInput$.pipe(
                filter(res => (res || '').length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.memberLoading = true),
                switchMap(search => this.memberService.smartsearch(search).pipe(
                    catchError(() => of([])),
                    tap(() => this.memberLoading = false)
                ))
            )
        );
    }

    private setFormData() {
        if (this.waitingList) {
            this.isEditMode = true;
            const temp: any = { ...this.waitingList };
            temp.entryDate = DateUtility.stringToDate(this.waitingList.entryDate);
            temp.fulfilledDate = this.waitingList.fulfilledDate ? DateUtility.stringToDate(this.waitingList.fulfilledDate) : '';
            this.frmWaitingList.patchValue(temp);
        }
    }

    trackByFn(item: MemberSearchResult) {
        return item.memberId;
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    private create(waitinglist: WaitingList) {
        this.waitinglistService.add(waitinglist).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }

    private update(waitinglist: WaitingList) {
        this.waitinglistService.update(this.waitingList.id, waitinglist).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }


    save() {
        this.isFormSubmitted = true;
        if (this.frmWaitingList.invalid) {
            return;
        }
        const formValue = { ...this.frmWaitingList.value };
        const waitinglist: WaitingList = Object.assign(formValue, {
            entryDate: DateUtility.dateToString(formValue.entryDate),
            fulfilledDate: DateUtility.dateToString(formValue.fulfilledDate),
            book: {
                bookId: this.bookId
            }
        })
        if (this.isEditMode) {
            this.update( waitinglist)
        } else {
            this.create( waitinglist);
        }
    }

}
