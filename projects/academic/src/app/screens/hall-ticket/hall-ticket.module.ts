import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HallTicketRoutingModule, HollTicketRoutingComponents } from './hall-ticket-routing.module';
import { SharedModule } from '@academic-shared';

@NgModule({
  declarations: [
    ...HollTicketRoutingComponents,
  ],
  imports: [
    CommonModule,
    SharedModule,
    HallTicketRoutingModule
  ]
})
export class HallTicketModule { }
