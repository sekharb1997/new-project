import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { LeaveComponent } from "./leave.component";
import { LeaveRequestListComponent } from "./request-list/request-list.component";

const routes: Routes = [
    {
        path: "",
        component: LeaveComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: LeaveRequestListComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class LeaveRoutingModule {}

export const LeaveRoutingComponents = [LeaveComponent, LeaveRequestListComponent];

export const LeaveEntryComponents = [];
