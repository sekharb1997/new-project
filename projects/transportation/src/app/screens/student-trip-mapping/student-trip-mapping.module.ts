import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StudentTripMappingRoutingModule, StudentTripMappingRoutingComponents } from './student-trip-mapping-routing.module';
import { AutoAssignComponent } from './auto-assign/auto-assign.component';
import { ManualAssignComponent } from './manual-assign/manual-assign.component'; 
import { BulkAssignTripMappingComponent } from './bulk-assign/bulk-assign.component';
import { SharedModule } from '@academic-shared';

@NgModule({
  declarations: [
    ...StudentTripMappingRoutingComponents,
    AutoAssignComponent,
    ManualAssignComponent,
    BulkAssignTripMappingComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    StudentTripMappingRoutingModule
  ]
})
export class StudentTripMappingModule { }
