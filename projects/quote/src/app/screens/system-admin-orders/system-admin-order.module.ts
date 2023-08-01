import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@academic-shared';
import { AccordionModule } from "ngx-bootstrap/accordion";
import { SystemAdminOrdersComponents, SystemAdminOrdersRoutingModule } from './system-admin-order-routing.module';

@NgModule({
  declarations: [
    ...SystemAdminOrdersComponents,
  ],
  imports: [
    CommonModule,
    SharedModule,
    SystemAdminOrdersRoutingModule,
    AccordionModule.forRoot(),
  ]
})
export class SystemAdminOrdersModule { }
