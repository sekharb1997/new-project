import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { OnBoardingDashboardComponent } from "./dashboard.component";

const routes: Routes = [
    {
        path: "",
        component: OnBoardingDashboardComponent
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class OnBoardingDashboardRoutingModule { }

export const OnBoardingDashboardRoutingComponents = [
    OnBoardingDashboardComponent
];