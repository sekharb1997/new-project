import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentAssignmentComponent } from './student-assignment.component';

const routes: Routes = [
  {
      path: "",
      component: StudentAssignmentComponent,
      children: [
        { path: "", redirectTo: "draft", pathMatch: "full" },
         
      ],
    }
  ]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StudentAssignmentRoutingModule { }
