import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ScreensComponent } from './screens.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AuthGuard } from 'projects/common/src/public-api';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: '', redirectTo: 'security/list', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            {
                path: 'security',
                loadChildren: () => import('./student/student.module').then(m => m.StudentModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, DashboardComponent];

export const ScreensEntryComponents = [];
