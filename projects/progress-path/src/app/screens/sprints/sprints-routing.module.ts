import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { SprintsComponent } from './sprints.component';
import { AddEditSprintComponent } from './add-edit/add-edit.component';


const routes: Routes = [
  {
      path: "",
      component: SprintsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SprintsRoutingModule { }

export const SprintsRoutingComponents = [
  SprintsComponent,
  AddEditSprintComponent
];
