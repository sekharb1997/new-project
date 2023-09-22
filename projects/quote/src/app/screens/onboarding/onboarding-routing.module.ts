import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { OnBoardingComponent } from './onboarding.component';
import { AddEditOnBoardingComponent } from './add-edit/add-edit.component';
import { OnBoardingDetailsResolver } from './onboarding-details.resolver';
import { OnBoardingDashboardComponent } from './dashboard/dashboard.component';
import { OnBoardingListComponent } from './list/list.component';
import { MileStoneStatusBoxComponent } from './milestone-status/milestone-status.component';


const routes: Routes = [
  {
    path: "",
    component: OnBoardingComponent,
    children: [
      { path: "", redirectTo: "list", pathMatch: "full" },
      { path: "list", component: OnBoardingListComponent },
      {
        path: "school-dashboard",
        loadChildren: () => import("./dashboard/dashboard.module").then(m => m.OnBoardingDashboardModule),
        resolve: {
          schoolData: OnBoardingDetailsResolver,
        },
      }
    ]
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OnBoardingRoutingModule { }

export const OnBoardingRoutingComponents = [
  OnBoardingComponent,
  OnBoardingListComponent,
  AddEditOnBoardingComponent,
  MileStoneStatusBoxComponent
];
