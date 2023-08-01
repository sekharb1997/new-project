import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AssignHallTicketNumberComponent } from './assign-hall-ticket-number/assign-hall-ticket-number.component';

import { HallTicketComponent } from './hall-ticket.component';
import { PrintHallTicketComponent } from './print-hall-ticket/print-hall-ticket.component';
import { TemplateSetupComponent } from './template-setup/template-setup.component';

const routes: Routes = [{
  path: '', component: HallTicketComponent,
  children: [
    { path: "", redirectTo: "print-hall-tickets", pathMatch: "full" },
    { path: "print-hall-tickets", component: PrintHallTicketComponent },
    { path: "assign-hall-ticket-numbers", component: AssignHallTicketNumberComponent },
    { path: "template-setup", component: TemplateSetupComponent }
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HallTicketRoutingModule { }

export const HollTicketRoutingComponents = [
  HallTicketComponent,
  PrintHallTicketComponent,
  AssignHallTicketNumberComponent,
  TemplateSetupComponent
];
