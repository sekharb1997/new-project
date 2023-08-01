import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { MemberListComponent } from './list/list.component';
import { MemberComponent } from './member.component';
import { MemberAddEditComponent } from './add-edit/add-edit.component';
import { MemberDashboardComponent } from './dashboard/dashboard.component';
import { MemberBookIssuedInfoComponent } from './book-issued-info/book-issued-info.component';
import { MemberSubscriptionInfoComponent } from './subscription-info/subscription-info.component';
import { MemberDashboardOverviewComponent } from './dashboard/overview/overview.component';
import { MemberCheckInInfoComponent } from './check-in-info/check-in-info.component';
import { MemberSummaryComponent } from './summary/summary.component';
import { MemberDashboardPunchComponent } from './dashboard/punch/punch.component';
import { MemberDashboardSubscriptionComponent } from './dashboard/subscription/subscription.component';
import { MemberDashboardTransactionsComponent } from './dashboard/transactions/transactions.component';
import { AddEditSubscriptionPopupComponent } from './add-edit-subscription-popup/add-edit-subscription-popup.component';
import { MemberCheckInOutPopupComponent } from './check-in-out-popup/check-in-out-popup.component';
import { MemberIssueBookPopupComponent } from './issue-book-popup/issue-book-popup.component';
import { MemberSearchBoxComponent } from './search-box/search-box.component';
import { MemberDetailsResolver } from './member-details.resolver';

const routes: Routes = [
    {
        path: '',
        component: MemberComponent,
        children: [
            { path: '', redirectTo: 'list', pathMatch: 'full', },
            { path: 'list', component: MemberListComponent },
            {
                path: 'dashboard/:id',
                component: MemberDashboardComponent,
                resolve: { memberData: MemberDetailsResolver }
            },
            { path: 'add', component: MemberAddEditComponent },
            { path: 'edit/:id', component: MemberAddEditComponent },
        ]
    }
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class MemberRoutingModule { }

export const MemberRoutingComponents = [
    MemberComponent, MemberListComponent, MemberAddEditComponent, MemberDashboardComponent,
    MemberBookIssuedInfoComponent, MemberCheckInInfoComponent, MemberDashboardOverviewComponent,
    MemberSubscriptionInfoComponent, MemberSummaryComponent, MemberDashboardPunchComponent,
    MemberDashboardSubscriptionComponent, MemberDashboardTransactionsComponent, MemberSearchBoxComponent
];

export const MemberEntryComponents = [
    AddEditSubscriptionPopupComponent,
    MemberCheckInOutPopupComponent, MemberIssueBookPopupComponent
]