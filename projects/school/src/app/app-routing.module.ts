import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { ModuleLoadGuard } from "projects/common/src/lib";
import { ClassSectionCreationComponent } from "./screens/class-section/class-section-creation/class-section-creation.component";
import { ValidateComponent } from "./validate/validate.component";

const routes: Routes = [
    {
        path: "validate",
        component: ValidateComponent,
    },
    { path: "class-section-creation", component: ClassSectionCreationComponent },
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
