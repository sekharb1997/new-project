import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Transaction, Book, MemberSearchResult } from 'models';
import { Subject, Observable, concat, of } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TransactionsService, BookService, MemberService } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter } from 'rxjs/operators';
import { DateUtility, DefaultDateOption } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './issue-book-popup.component.html',
    styleUrls: ['issue-book-popup.component.scss']
})

export class DashboardIssueBookPopupComponent implements OnInit {

    onClose: Subject<boolean> = new Subject();
    frmTransaction: FormGroup;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    book$: Observable<Book[]>;
    bookLoading = false;
    bookInput$ = new Subject<string>();

    member$: Observable<any>;
    memberLoading = false;
    memberInput$ = new Subject<string>();

    error: string;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private memberService: MemberService,
        private transactionService: TransactionsService, private bookService: BookService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.loadBook();
        this.loadMember();
    }

    private createForm() {
        this.frmTransaction = this.formBuilder.group({
            issueDate: [new Date(), [Validators.required]],
            expectedReturnDate: [null, [Validators.required]],
            book: this.formBuilder.group({
                bookId: [null, [Validators.required]]
            }),
            member: this.formBuilder.group({
                memberId: [null, [Validators.required]]
            })
        })
    }

    get memberGroup(): FormGroup {
        return this.frmTransaction.get('member') as FormGroup;
    }

    get bookGroup(): FormGroup {
        return this.frmTransaction.get('book') as FormGroup;
    }

    private loadBook() {
        this.book$ = concat(
            of([]), // default items
            this.bookInput$.pipe(
                filter(res => (res || '').length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.bookLoading = true),
                switchMap(search => this.bookService.smartsearch(search).pipe(
                    catchError(() => of([])),
                    tap(() => this.bookLoading = false)
                ))
            )
        );
    }

    bookTrackByFn(item: Book) {
        return item.bookId;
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

    memberTrackByFn(item: MemberSearchResult) {
        return item.memberId;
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
        if (this.frmTransaction.invalid) {
            return;
        }
        const formValue = this.frmTransaction.value;
        const transactions: Transaction = Object.assign(formValue, {
            issueDate: DateUtility.dateToString(formValue.issueDate),
            expectedReturnDate: DateUtility.dateToString(formValue.expectedReturnDate),
        })
        this.transactionService.issueBook(transactions).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }

}
