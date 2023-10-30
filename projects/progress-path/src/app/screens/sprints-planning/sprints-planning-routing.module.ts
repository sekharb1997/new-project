import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { SprintsPlanningComponent } from './sprints-planning.component';
import { StartSprintComponent } from './start-sprint/start-sprint.component';
import { SprintPlanningSearchBoxComponent } from './search-box/search-box.component';


const routes: Routes = [
  {
      path: "",
      component: SprintsPlanningComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SprintsPlanningRoutingModule { }

export const SprintsPlanningRoutingComponents = [
  SprintsPlanningComponent,
  StartSprintComponent,
  SprintPlanningSearchBoxComponent
];
