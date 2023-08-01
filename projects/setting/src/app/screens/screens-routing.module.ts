import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { ListComponent } from './list/list.component';
import { AddEditDataTableSetupComponent } from "./add-edit/add-edit.component";
import { ApplicationSettingComponent } from "./application-setting/application-setting.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "dashboard", component: ListComponent },
            { path: "application-setting", component: ApplicationSettingComponent },
            { path: "", redirectTo: "dashboard", pathMatch: "full" }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, ListComponent, ApplicationSettingComponent];

export const ScreensEntryComponents = [AddEditDataTableSetupComponent];
