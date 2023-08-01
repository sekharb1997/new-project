import { NgModule } from '@angular/core';
import { DashboardRoutingModule, DashboardRoutingComponents } from "./dashboard-routing.module"
import { SharedModule } from '@finance-shared';
import {NguCarouselModule} from "@ngu/carousel";



@NgModule({
  declarations: [DashboardRoutingComponents],
  imports: [
    DashboardRoutingModule,
    SharedModule,
    NguCarouselModule,
  ]
})
export class DashboardModule { }
