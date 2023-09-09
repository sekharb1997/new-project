import { NgModule } from '@angular/core';
import { SprintsPlanningRoutingModule, SprintsPlanningRoutingComponents } from "./sprints-planning-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { AngularEditorModule } from '@kolkov/angular-editor';

@NgModule({
  declarations: [SprintsPlanningRoutingComponents],
  imports: [
    SprintsPlanningRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    AccordionModule.forRoot(),
    DragDropModule,
    AngularEditorModule
  ]
})
export class SprintsPlanningModule { }
