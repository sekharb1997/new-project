import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Input } from "hammerjs";
import { BsModalRef } from "ngx-bootstrap/modal";

@Component({
    templateUrl: "./view-task-info.component.html",
    styleUrls: ["view-task-info.component.scss"],
})

export class ViewTaskInfoComponent implements OnInit{
    
    taskInfo:any;


    ViewTaskForm: FormGroup;

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder)
    {

    }
    ngOnInit(): void {
       this.createForm();
    }
    
    createForm()
    {
        this.ViewTaskForm = this.formBuilder.group({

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