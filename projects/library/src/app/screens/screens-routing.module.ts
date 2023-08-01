import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ScreensComponent } from './screens.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DashboardIssueBookPopupComponent } from './dashboard/issue-book-popup/issue-book-popup.component';
import { AuthGuard } from 'projects/common/src/public-api';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full', },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'member', loadChildren: () => import('./member/member.module').then(m => m.MemberModule) },
            { path: 'inventory', loadChildren: () => import('./inventory/inventory.module').then(m => m.InventoryModule) },
            { path: 'reports', loadChildren: () => import('./reports/reports.module').then(m => m.ReportsModule) },
        ]
    }
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent, DashboardComponent
];


export const ScreensEntryComponents = [
    DashboardIssueBookPopupComponent
]