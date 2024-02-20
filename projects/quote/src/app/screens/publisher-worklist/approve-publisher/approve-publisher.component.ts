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
    templateUrl: "./approve-publisher.component.html",
    styleUrls: ["approve-publisher.component.scss"],
})
export class ApprovePublisherComponent implements OnInit {

    pubData:any;

    approvePubForm: FormGroup;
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
        this.getPreferedPublishers();
    }

    private createForm() {
        this.approvePubForm = this.formBuilder.group({
            publisherId: ["", Validators.required],
        });

    }

    getPreferedPublishers(){
        this.quoteService.getPreferedPublishers("Publisher").subscribe((res:any[]) => {
            this.pubworkData = res;
        })
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        
        if (this.approvePubForm.controls.publisherId.value == null) {
            return false;
        }
        if (this.approvePubForm.invalid) {
            return;
        }

        this.spinner.show();
        this.pubData.status = "Approved";
        this.pubData.publisherId = this.approvePubForm.controls.publisherId.value;
        this.quoteService.updatePublisherAcceptReject(this.pubData).subscribe((res:any[]) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        },err=>{
            this.spinner.hide();
        })
       
        
    }
}
