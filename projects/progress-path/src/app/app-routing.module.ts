import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { ModuleLoadGuard } from "projects/common/src/lib";
import { ValidateComponent } from "./validate/validate.component";
import { ProBoardComponent } from "./components/pro-board.component";

const routes: Routes = [
    {
        path: "validate",
        component: ValidateComponent,
    },
    // {
    //     path: "validate/task/:id",
    //     component: ValidateComponent,
    // },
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
