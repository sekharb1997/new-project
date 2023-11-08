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
    templateUrl: "./approve-textbook.component.html",
    styleUrls: ["approve-textbook.component.scss"],
})
export class ApproveTextbookComponent implements OnInit {

    textbookData:any;

    approveTextbookForm: FormGroup;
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
        this.getPreferedTextbooks();
    }

    private setFormData() {
        const textbookData: any = { ...this.textbookData };
        this.approveTextbookForm.patchValue(textbookData);
    }

    private createForm() {
        this.approveTextbookForm = this.formBuilder.group({
            publisherId: ["", Validators.required],
            textbookName: ["", Validators.required],
            mrp: ["", Validators.required],
            studentDiscount: ["", Validators.required],
            courseName: ["", Validators.required],
            aksharProposedDiscount: ["", Validators.required],
            subjectName: ["", Validators.required],
        });

    }

    getPreferedTextbooks(){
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

    save(modal: any) {
        
        if (this.approveTextbookForm.controls.publisherId.value == null) {
            return false;
        }
        if (this.approveTextbookForm.invalid) {
            return;
        }

        this.spinner.show();
        this.textbookData.status = "Approved";
        this.textbookData.publisherId = this.approveTextbookForm.controls.publisherId.value;
        this.quoteService.updateTextBooksAccept(this.textbookData.id,this.textbookData).subscribe((res:any[]) => {
            this.spinner.hide();
            modal.fire();
        },err=>{
            this.spinner.hide();
        })
       
        
    }
}
