import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrderManagementRoutingComponents, OrderManagementRoutingModule } from './order-management-routing.module';
import { SharedModule } from '@academic-shared';
import { AccordionModule } from "ngx-bootstrap/accordion";

@NgModule({
  declarations: [
    ...OrderManagementRoutingComponents,
  ],
  imports: [
    CommonModule,
    SharedModule,
    OrderManagementRoutingModule,
    AccordionModule.forRoot(),
  ]
})
export class OrderManagementModule { }
