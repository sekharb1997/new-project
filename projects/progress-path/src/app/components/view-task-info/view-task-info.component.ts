import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Input } from "hammerjs";
import { BsModalRef } from "ngx-bootstrap/modal";
import { ProtrackService } from "../../core/service/protrack.service";
import { th } from "date-fns/locale";

@Component({
    templateUrl: "./view-task-info.component.html",
    styleUrls: ["view-task-info.component.scss"],
})

export class ViewTaskInfoComponent implements OnInit{
    HistoryComm = [];
    taskInfo:any;


    ViewTaskForm: FormGroup;
    reorderable: boolean = true;
    loadingIndicator: boolean = true;
    
    
 
   rows = [
     { name: 'Austin', gender: 'Male', company: 'Swimlane' },
     { name: 'Dany', gender: 'Male', company: 'KFC' },
     { name: 'Molly', gender: 'Female', company: 'Burger King' },
   ];
   columns = [
     { prop: 'name' },
     { name: 'Gender' },
     { name: 'Company' }
   ];

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder, private proSrvc:ProtrackService)
    {

    }
    ngOnInit(): void {
       this.createForm();
       this.showHistory();
    console.log(this.taskInfo,'tf');

    }
    createForm()
    {
        this.ViewTaskForm = this.formBuilder.group({

        })
    }

    showHistory(){
        this.proSrvc.getHistoryComment().subscribe(res =>{
console.log(res,'His');
this.HistoryComm = res;
console.log(this.HistoryComm,'Hiscomm');

        })
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
       
        this.bsModalRef.hide();
    }

    save(modal)
    {

    }
}