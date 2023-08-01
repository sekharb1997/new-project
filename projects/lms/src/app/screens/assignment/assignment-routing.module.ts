import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { AssignmentComponent } from "./assignment.component";

const routes: Routes = [
  {
      path: "",
      component: AssignmentComponent,
      children: [
        { path: "", redirectTo: "draft", pathMatch: "full" },
        {
          path: "draft",
          loadChildren: () => import("./draft/draft.module").then((m) => m.DraftModule),
        },
        {
          path: "studentwork",
          loadChildren: () => import("./student-work/student-work.module").then((m) => m.StudentWorkModule),
        },
         
      ],
    }
  ]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AssignmentRoutingModule { }
