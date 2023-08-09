import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { ChapterSetupComponent } from "./chapter-setup/chapter-setup.component";
import { AddEditChapterComponent } from "./add-edit-chapter-setup/add-edit-chapter-setup.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "chapter-setup", pathMatch: "full" },
            { path: "chapter-setup", component: ChapterSetupComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule {}

export const SettingRoutingComponents = [SettingComponent, ChapterSetupComponent];

export const SettingEntryComponents = [AddEditChapterComponent];
