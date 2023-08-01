import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StationaryOrdersComponent } from './stationary-orders.component';
import { PendingOrdersComponent } from './pending-orders/pending-orders.component';
import { CompletedOrdersComponent } from './completed-orders/completed-orders.component';

const routes: Routes = [{
  path: '', component: StationaryOrdersComponent,
  children: [
    { path: "", redirectTo: "pending-orders", pathMatch: "full" },
    { path: "pending-orders", component: PendingOrdersComponent },
    { path: "completed-orders", component: CompletedOrdersComponent },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StationaryOrdersRoutingModule { }

export const StationaryOrdersComponents = [
  StationaryOrdersComponent,
  PendingOrdersComponent,
  CompletedOrdersComponent,
];
