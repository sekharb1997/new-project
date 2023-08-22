import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { SchoolProfileComponent } from "./profile/profile.component";
import { SchoolClassSectionComponent } from "./class-section/class-section.component";
import { SchoolDegreeDepartmentComponent } from "./degree-department/degree-department.component";
import { ClassSectionCreationComponent } from "./class-section/class-section-creation/class-section-creation.component";
import { BranchComponent } from "./branch/branch.component";
import { SettingsBarComponent } from "../layout/settings-bar/settings-bar.component";


const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "class-section", component: SchoolClassSectionComponent },
            { path: "degree-department", component: SchoolDegreeDepartmentComponent },
            { path: "profile", component: SchoolProfileComponent },
            {path:'branch',component: BranchComponent,canActivateChild:[AuthGuard]}],
    },
    {path:'settings',component: SettingsBarComponent},
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent,
    SchoolClassSectionComponent,
    SchoolDegreeDepartmentComponent,
    SchoolProfileComponent,
    BranchComponent
];

export const ScreensEntryComponents = [];
