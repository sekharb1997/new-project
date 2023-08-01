import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrderManagementComponent } from './order-management.component';
import { NewOrderComponent } from './new-order/new-order.component';
import { OrderHistoryComponent } from './order-history/order-history.component';

const routes: Routes = [{
  path: '', component: OrderManagementComponent,
  children: [
    { path: "", redirectTo: "new-order", pathMatch: "full" },
    { path: "new-order", component: NewOrderComponent },
    { path: "order-history", component: OrderHistoryComponent },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrderManagementRoutingModule { }

export const OrderManagementRoutingComponents = [
  OrderManagementComponent,
  NewOrderComponent,
  OrderHistoryComponent,
];
