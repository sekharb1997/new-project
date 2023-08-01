import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { BookReportsComponent } from './book/book.component';
import { MemberReportsComponent } from './member/member.component';
import { ReportsComponent } from './reports.component';
import { TransactionsReportsComponent } from './transactions/transactions.component';
import { BooksDueTodayReportsComponent } from './books-due-today/books-due-today.component';
import { WaitingListReportsComponent } from './waiting-list/waiting-list.component';
import { SubscriptionReportsComponent } from './subscription/subscription.component';
import { SubscriptionExpiringSoonReportsComponent } from './subscription-expiring-soon/subscription-expiring-soon.component';
import { HomeReportsComponent } from './home/home.component';

const routes: Routes = [
    {
        path: '',
        component: ReportsComponent,
        children: [
            { path: '', component: HomeReportsComponent },
            { path: 'book', component: BookReportsComponent },
            { path: 'member', component: MemberReportsComponent },
            { path: 'transactions', component: TransactionsReportsComponent },
            { path: 'books-due-today', component: BooksDueTodayReportsComponent },
            { path: 'waiting-list', component: WaitingListReportsComponent },
            { path: 'subscription', component: SubscriptionReportsComponent },
            { path: 'subscription-expiring-soon', component: SubscriptionExpiringSoonReportsComponent },
        ]
    }
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportsRoutingModule { }

export const ReportsComponents = [
    ReportsComponent, MemberReportsComponent, BookReportsComponent, WaitingListReportsComponent,
    TransactionsReportsComponent, BooksDueTodayReportsComponent, SubscriptionReportsComponent,
    SubscriptionExpiringSoonReportsComponent, HomeReportsComponent
];

