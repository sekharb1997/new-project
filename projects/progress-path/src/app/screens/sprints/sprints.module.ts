import { NgModule } from '@angular/core';
import { SprintsRoutingModule, SprintsRoutingComponents } from "./sprints-routing.module"
import { SharedModule } from '../../shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [SprintsRoutingComponents],
  imports: [
    SprintsRoutingModule,
    SharedModule,
    BsDatepickerModule.forRoot(),
    ModalModule.forRoot(),
  ]
})
export class SprintsModule { }
