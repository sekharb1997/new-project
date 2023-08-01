import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ReportComponent } from './report.component';

const routes: Routes = [
{
  path: '', component: ReportComponent,
  children: [
    { path: "", pathMatch: "full" }],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }

export const ReportRoutingComponents = [
  ReportComponent
];

export const ReportEntryComponents = [];
