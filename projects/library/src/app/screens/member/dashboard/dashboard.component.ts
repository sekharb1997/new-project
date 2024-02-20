import { Component, OnInit, ViewChild } from '@angular/core';
import { Breadcrumb, MemberInfo, MemberPunch } from 'models';
import { ActivatedRoute, Router } from '@angular/router';
import { MemberService, Images } from '@library-core';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { MemberCheckInOutPopupComponent } from '../check-in-out-popup/check-in-out-popup.component';
import { MemberIssueBookPopupComponent } from '../issue-book-popup/issue-book-popup.component';
import { MemberDashboardOverviewComponent } from './overview/overview.component';
import { MemberDashboardPunchComponent } from './punch/punch.component';
import { MemberDashboardSubscriptionComponent } from './subscription/subscription.component';
import { MemberDashboardTransactionsComponent } from './transactions/transactions.component';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['dashboard.component.scss']
})

export class MemberDashboardComponent implements OnInit {

    memberData: MemberInfo;
    memberId: number;
    breadcrumbs: Breadcrumb[] = [{
        text: 'Member Management',
        route: ''
    }, {
        text: 'Member Details',
        route: ''
    }];
    checkInData: MemberPunch;
    checkInDataLoaded: boolean;
    checkInModalRef: BsModalRef;
    bookIssueModalRef: BsModalRef;
    defaultImage: string = Images.user;


    @ViewChild('tabs', { static: true }) tabs: TabsetComponent;
    @ViewChild('overview', { static: true }) overview: MemberDashboardOverviewComponent;
    @ViewChild('punch', { static: true }) punch: MemberDashboardPunchComponent;
    @ViewChild('subscription', { static: true }) subscription: MemberDashboardSubscriptionComponent;
    @ViewChild('transactions', { static: true }) transactions: MemberDashboardTransactionsComponent;


    constructor(private activatedRoute: ActivatedRoute, private router: Router,
        private memberService: MemberService, private modalService: BsModalService,private toastr: ToastrService) {
    }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        const data: MemberInfo = this.activatedRoute.snapshot.data.memberData;
        if (!data) {
            this.router.navigateByUrl('/member');
        } else {
            this.memberData = data;
            this.memberId = data.memberId;
            this.checkMemberCheckedIn();
        }
    }

    private getMemberData() {
        this.memberService.basicInfo(this.memberId).subscribe(result => {
            this.memberData = result;
        })
    }

    private checkMemberCheckedIn() {
        this.checkInDataLoaded = false;
        this.memberService.checkMemberCheckedIn(this.memberId).subscribe(result => {
            this.checkInData = result;
            this.checkInDataLoaded = true;
        }, () => {
            this.checkInData = null;
            this.checkInDataLoaded = true;
        });
    }

    checkInClick() {
        const initialState = {
            checkInData: {
                member: {
                    memberId: this.memberId
                }
            },
            isEditMode: false
        };
        this.checkInModalRef = this.modalService.show(MemberCheckInOutPopupComponent, { initialState });
        this.checkInModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.checkMemberCheckedIn();
                this.overview.getCheckInData();
                this.overview.getMemberSummary();
                this.punch.getCheckInData();
            }
        })
    }

    checkOutClick() {
        const initialState = {
            checkInData: { ...this.checkInData },
            isEditMode: true
        };
        this.checkInModalRef = this.modalService.show(MemberCheckInOutPopupComponent, { initialState });
        this.checkInModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.checkMemberCheckedIn();
                this.overview.getCheckInData();
                this.overview.getMemberSummary();
                this.punch.getCheckInData();
            }
        });
    }

    issueBookClick() {
        const initialState = {
            memberId: this.memberId,
        };
        this.bookIssueModalRef = this.modalService.show(MemberIssueBookPopupComponent, { initialState });
        this.bookIssueModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.overview.getTransactionData();
                this.overview.getMemberSummary();
                this.transactions.getTransactionData();
            }
        });
    }

    deleteMember() {
        this.memberService.remove(this.memberId).subscribe(x => {
            this.toastr.success('Request has been submitted successfully.','Success');
            setTimeout(() => {
                this.router.navigate(['../..'], { relativeTo: this.activatedRoute });
            }, 0);
        })
    }


    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

}
