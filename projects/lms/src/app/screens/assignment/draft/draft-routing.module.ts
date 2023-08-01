import { NgModule } from '@angular/core';
import { Routes, RouterModule } from "@angular/router";
import { DraftComponent } from "./draft.component";
import {DraftAssignmentDetailComponent} from "./draft-assignment-detail/draft-assignment-detail.component"
import {AssignmentStudentMappingPopupComponent} from "./assignment-student-mapping-popup/assignment-student-mapping-popup.component"

const routes: Routes = [
  {
      path: "",
      component: DraftComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DraftRoutingModule { }

export const DraftRoutingComponents = [
  AssignmentStudentMappingPopupComponent, DraftAssignmentDetailComponent, DraftComponent
];

export const DraftEntryComponents = [DraftComponent];
