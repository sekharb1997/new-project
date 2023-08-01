import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { ModuleLoadGuard } from "projects/common/src/lib";
import { PublisherPreferenceComponent } from "./screens/publisher-preferences/publisher-preferences.component";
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
   
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule],
})
export class AppRoutingModule { }
