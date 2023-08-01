import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { ModuleLoadGuard } from "projects/common/src/lib";
import { ValidateComponent } from "./validate/validate.component";

const routes: Routes = [
  {
    path: "validate",
    component: ValidateComponent,
  },
  {
    path: "",
    canLoad: [ModuleLoadGuard],
    loadChildren: () => import("./screens/screens.module").then((m) => m.ScreensModule),
  },
  { path: 'reports', loadChildren: () => import('./screens/reports/reports.module').then(m => m.ReportsModule) }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
