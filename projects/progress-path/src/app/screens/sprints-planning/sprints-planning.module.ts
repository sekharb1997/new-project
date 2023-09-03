import { NgModule } from '@angular/core';
import { SprintsPlanningRoutingModule, SprintsPlanningRoutingComponents } from "./sprints-planning-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AlertModule } from 'ngx-bootstrap/alert';
import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
  declarations: [SprintsPlanningRoutingComponents],
  imports: [
    SprintsPlanningRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    AlertModule.forRoot(),
    DragDropModule
  ]
})
export class SprintsPlanningModule { }
