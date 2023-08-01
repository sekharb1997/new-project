import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ValidateComponent } from './validate/validate.component';
import { ModuleLoadGuard } from 'projects/common/src/public-api';

const routes: Routes = [
  {
    path: 'validate',
    component: ValidateComponent
  },
  {
    path: '',
    canLoad: [ModuleLoadGuard],
    loadChildren: () => import('./screens/screens.module').then(m => m.ScreensModule)
  },
  { path: 'report', loadChildren: () => import('./screens/report/report.module').then(m => m.ReportModule) },

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
