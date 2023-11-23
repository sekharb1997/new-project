import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, LookupService, ValidationService } from "projects/common/src/lib";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";
import { CommonConstant, QuoteService } from "../../../core";
import { LookupCategory } from "models";
import { Input } from "hammerjs";

@Component({
    templateUrl: "./add-publisher.component.html",
    styleUrls: ["add-publisher.component.scss"],
})
export class AddPublisherComponent implements OnInit {

    textbookData:any;

    pubForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    pubworkData:any[]=[];

    constructor(
        private quoteService: QuoteService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private lookupService: LookupService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.setFormData();
    }

    private setFormData() {
        const textbookData: any = { ...this.textbookData };
        this.pubForm.patchValue(textbookData);
    }

    private createForm() {
        this.pubForm = this.formBuilder.group({
            publisherName: ["", Validators.required],
            executiveName: ["", Validators.required],
            executiveContact: ["", Validators.required]
        });

    }

    copy(inputElement){
        inputElement.select();
        document.execCommand('copy');
        inputElement.setSelectionRange(0, 0);

        this.toastr.success('Title has been copied');
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save(modal: any) {
        
        if (this.pubForm.controls.publisherName.value == null) {
            return false;
        }
        if (this.pubForm.invalid) {
            return;
        }

        this.spinner.show();

        const pubForm = {...this.pubForm.value};
        pubForm.schoolCode = window.sessionStorage.getItem('orgCode');
        pubForm.schoolName = window.sessionStorage.getItem('school');
 
        this.quoteService.addPublisher(pubForm).subscribe((res:any[]) => {
            this.spinner.hide();
            modal.fire();
        },err=>{
            this.spinner.hide();
        })
       
        
    }
}
