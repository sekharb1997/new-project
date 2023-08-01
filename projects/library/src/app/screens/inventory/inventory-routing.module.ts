import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { BookListComponent } from './list/list.component';
import { BookAddEditComponent } from './add-edit/add-edit.component';
import { BookDashboardComponent } from './dashboard/dashboard.component';
import { BookPurchaseHistoryComponent } from './purchase-history/purchase-history.component';
import { BookDashboardOverviewComponent } from './dashboard/overview/overview.component';
import { BookSummaryComponent } from './summary/summary.component';
import { BookDashboardTransactionsComponent } from './dashboard/transactions/transactions.component';
import { IssueBookPopupComponent } from './issue-book-popup/issue-book-popup.component';
import { InventoryComponent } from './inventory.component';
import { BookSearchBoxComponent } from './search-box/search-box.component';
import { BookIssuedInfoComponent } from './book-issued-info/book-issued-info.component';
import { BookWaitingListInfoComponent } from './waiting-list-info/waiting-list-info.component';
import { BookDashboardWatingListComponent } from './dashboard/waiting-list/waiting-list.component';
import { WaitingListPopupComponent } from './waiting-list-popup/waiting-list-popup.component';
import { BookDetailsResolver } from './book-details.resolver';
import { BookDashboardPurchasesComponent } from './dashboard/purchases/purchases.component';
import { AddEditPurchasePopupComponent } from './add-edit-purchase-popup/add-edit-purchase-popup.component';


const routes: Routes = [
    {
        path: '',
        component: InventoryComponent,
        children: [
            { path: '', redirectTo: 'list', pathMatch: 'full', },
            { path: 'list', component: BookListComponent },
            {
                path: 'dashboard/:id',
                component: BookDashboardComponent,
                resolve: { bookData: BookDetailsResolver }
            },
            { path: 'add', component: BookAddEditComponent },
            { path: 'edit/:id', component: BookAddEditComponent },
        ]
    }
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class InventoryRoutingModule { }

export const InventoryRoutingComponents = [
    InventoryComponent, BookListComponent, BookAddEditComponent, BookDashboardComponent,
    BookPurchaseHistoryComponent, BookIssuedInfoComponent, BookDashboardOverviewComponent, BookSummaryComponent,
    BookDashboardTransactionsComponent, BookSearchBoxComponent, BookWaitingListInfoComponent,
    BookDashboardWatingListComponent, BookDashboardPurchasesComponent
];

export const InventoryEntryComponents = [
    IssueBookPopupComponent, WaitingListPopupComponent, AddEditPurchasePopupComponent
]