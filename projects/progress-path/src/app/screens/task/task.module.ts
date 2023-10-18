import { NgModule } from '@angular/core';
import { TaskRoutingModule, TaskRoutingComponents } from "./task-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TabsModule } from 'ngx-bootstrap/tabs';

@NgModule({
  declarations: [TaskRoutingComponents],
  imports: [
    TaskRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
    TabsModule.forRoot(),
  ]
})
export class TaskModule { }
