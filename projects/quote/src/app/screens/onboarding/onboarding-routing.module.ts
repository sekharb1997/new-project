import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { OnBoardingComponent } from './onboarding.component';
import { AddEditOnBoardingComponent } from './add-edit/add-edit.component';


const routes: Routes = [
  {
      path: "",
      component: OnBoardingComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OnBoardingRoutingModule { }

export const OnBoardingRoutingComponents = [
  OnBoardingComponent,
  AddEditOnBoardingComponent
];
