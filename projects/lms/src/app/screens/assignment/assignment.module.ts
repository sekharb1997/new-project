import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { AssignmentRoutingModule } from "./assignment-routing.module";
import { SharedModule } from "../../shared";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";


@NgModule({
  declarations: [],
  imports: [
        AssignmentRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        BsDropdownModule.forRoot(),
        ModalModule.forRoot(),
  ]
})
export class AssignmentModule { }
