import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@academic-shared';
import { AccordionModule } from "ngx-bootstrap/accordion";
import { StationaryOrdersComponents, StationaryOrdersRoutingModule } from './stationary-orders-routing.module';

@NgModule({
  declarations: [
    ...StationaryOrdersComponents,
  ],
  imports: [
    CommonModule,
    SharedModule,
    StationaryOrdersRoutingModule,
    AccordionModule.forRoot(),
  ]
})
export class StationaryOrdersModule { }
