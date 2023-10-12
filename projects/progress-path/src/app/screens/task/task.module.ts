import { NgModule } from '@angular/core';
import { TaskRoutingModule, TaskRoutingComponents } from "./task-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [TaskRoutingComponents],
  imports: [
    TaskRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
  ]
})
export class TaskModule { }
