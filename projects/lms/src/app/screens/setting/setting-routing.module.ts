import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import {ChapterTopicsComponent} from "./chapter-topics/chapter-topics.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "chapter-topics", pathMatch: "full" },
            { path: "chapter-topics", component: ChapterTopicsComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule {}

export const SettingRoutingComponents = [SettingComponent];

export const SettingEntryComponents = [];
