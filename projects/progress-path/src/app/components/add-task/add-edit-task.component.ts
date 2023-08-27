import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    templateUrl: "./add-edit-task.component.html",
    styleUrls: ["add-edit-task.component.scss"],
})


export class AddEditTaskComponent implements OnInit {

    taskForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,) {
        this.createForm();
    }

    ngOnInit() {
        
    }

    private createForm() {
        this.taskForm = this.formBuilder.group({
            
        });
    }

    private setFormData() {
     
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save(modal: any) {
    }    
}