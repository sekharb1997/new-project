import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { DashboardComponent } from "./dashboard/dashboard.component";
import { ClassSectionCreationComponent } from "./class-section-creation/class-section-creation.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },
            { path: "dashboard", component: DashboardComponent },
            { path: "class-section-creation", component: ClassSectionCreationComponent }
        ],
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent, DashboardComponent,ClassSectionCreationComponent
];

export const ScreensEntryComponents = [];
