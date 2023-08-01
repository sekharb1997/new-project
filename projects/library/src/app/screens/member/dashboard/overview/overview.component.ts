import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MemberSummary, MemberPunch, Transaction, Subscription } from 'models';
import { MemberService, TransactionsService, SubscriptionsService } from '@library-core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditSubscriptionPopupComponent } from '../../add-edit-subscription-popup/add-edit-subscription-popup.component';
import { DateUtility } from 'projects/common/src/public-api';

@Component({
    selector: 'member-dashboard-overview',
    templateUrl: './overview.component.html',
    styleUrls: ['overview.component.scss']
})

export class MemberDashboardOverviewComponent implements OnInit {

    @Input()
    memberId: number;

    @Output()
    setTab: EventEmitter<number> = new EventEmitter();

    memberSummaryData: MemberSummary;
    punchData: MemberPunch[];
    transactionData: Transaction[];
    subscriptionData: Subscription;
    subscriptionError: string;
    subscriptionLoaded: boolean;

    toDate: Date = new Date();
    fromDate: Date;
    subscriptionModalRef: BsModalRef;


    constructor(private memberService: MemberService, private transactionsService: TransactionsService,
        private subscriptionService: SubscriptionsService, private modalService: BsModalService) {
    }

    ngOnInit() {
        this.getMemberSummary();
        this.fromDate = DateUtility.addMonths(this.toDate, -1);
        this.getCheckInData();
        this.getTransactionData();
        this.getLatestSubscription();
    }

    getMemberSummary() {
        this.memberService.summary(this.memberId).subscribe(x => {
            this.memberSummaryData = x;
        })
    }

    getCheckInData() {
        const params = {
            orderBy: 'date',
            direction: 'desc',
            page: 0,
            size: 10,
            fromDate: DateUtility.dateToString(this.fromDate),
            toDate: DateUtility.dateToString(this.toDate),
        }
        this.memberService.punchData(this.memberId, params).subscribe(x => {
            this.punchData = x.content;
        })
    }

    getTransactionData() {
        this.transactionsService.memberTransactions(this.memberId, {}).subscribe(x => {
            this.transactionData = x;
        })
    }

    private getLatestSubscription() {
        this.subscriptionLoaded = true;
        this.subscriptionService.latest(this.memberId).subscribe(x => {
            this.subscriptionData = x;
            this.subscriptionLoaded = true;
        }, (error) => {
            if (error.status === 403) {
                this.subscriptionError = "You dont have access to view data for member subscription";
            }
            this.subscriptionLoaded = true;
        })
    }

    addSubscription() {
        const initialState = {
            subscription: {
                member: {
                    memberId: this.memberId
                }
            },
            isEditMode: false
        };
        this.subscriptionModalRef = this.modalService.show(AddEditSubscriptionPopupComponent, { initialState });
        this.subscriptionModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getLatestSubscription();
                this.getMemberSummary();
            }
        })
    }

    updateSubsctiption() {
        const initialState = {
            subscription: { ...this.subscriptionData },
            isEditMode: true
        };
        this.subscriptionModalRef = this.modalService.show(AddEditSubscriptionPopupComponent, { initialState });
        this.subscriptionModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getLatestSubscription();
                this.getMemberSummary();
            }
        })
    }

}
