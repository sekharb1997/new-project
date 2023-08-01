import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PendingOrdersComponent } from './pending-orders/pending-orders.component';
import { CompletedOrders } from './processed-orders/completed-orders.component';
import { SystemAdminOrderManagement } from './system-admin-order-management.component';

const routes: Routes = [{
  path: '', component: SystemAdminOrderManagement,
  children: [
    { path: "", redirectTo: "pending-orders", pathMatch: "full" }, 
    { path: "pending-orders", component: PendingOrdersComponent },
    { path: "completed-orders", component: CompletedOrders },

   ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SystemAdminOrdersRoutingModule { }

export const SystemAdminOrdersComponents = [
    SystemAdminOrderManagement,
    PendingOrdersComponent,
    CompletedOrders,
];
