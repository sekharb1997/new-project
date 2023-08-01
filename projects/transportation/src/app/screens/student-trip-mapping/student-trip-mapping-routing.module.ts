import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AutoAssignComponent } from './auto-assign/auto-assign.component';
import { ManualAssignComponent } from './manual-assign/manual-assign.component'; 
import { BulkAssignTripMappingComponent } from './bulk-assign/bulk-assign.component';
import { StudentTripMappingComponent } from './student-trip-mapping.component';

const routes: Routes = [{
  path: '', component: StudentTripMappingComponent,
  children: [
    { path: "", redirectTo: "bulk-assign", pathMatch: "full" },
    { path: "bulk-assign", component: BulkAssignTripMappingComponent },
    { path: "manual-assign", component: ManualAssignComponent },
    { path: "auto-assign", component: AutoAssignComponent }
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StudentTripMappingRoutingModule { }

export const StudentTripMappingRoutingComponents = [
  StudentTripMappingComponent,
  BulkAssignTripMappingComponent,
  ManualAssignComponent,
  AutoAssignComponent
];
