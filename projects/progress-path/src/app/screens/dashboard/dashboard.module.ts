import { NgModule } from '@angular/core';
import { DashboardRoutingModule, DashboardRoutingComponents } from "./dashboard-routing.module"
import { NguCarouselModule } from "@ngu/carousel";
import { SharedModule } from '../../shared';

@NgModule({
  declarations: [DashboardRoutingComponents],
  imports: [
    DashboardRoutingModule,
    SharedModule,
    NguCarouselModule,
  ]
})
export class DashboardModule { }
