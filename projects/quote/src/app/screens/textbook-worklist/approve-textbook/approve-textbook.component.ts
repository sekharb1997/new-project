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
    courses:any[]=[];
    subjects:any[]=[];
    textbooks:any[]=[];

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
        this.getSubjects();
        this.getGrade();
        this.getPreferedTextbooks();
        this.getTextbooks();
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
            //courseId: ["", Validators.required],
            courseName: ["", Validators.required],
            subjectName: ["", Validators.required],
            aksharProposedDiscount: ["", Validators.required],
            //subjectId: ["", Validators.required],
        });

    }

    getPreferedTextbooks(){
        this.quoteService.getPreferedPublishers("Publisher").subscribe((res:any[]) => {
            this.pubworkData = res;
            this.getTextbooks();
        })
    }

    getTextbooks(){

        console.log("get tbs "+this.approveTextbookForm.controls.publisherId.value)
        console.log("get "+JSON.stringify(this.pubworkData))
        const courseName = this.approveTextbookForm.controls.courseName.value;
        const subjectName = this.approveTextbookForm.controls.subjectName.value;
        const publisherName = this.pubworkData.find(e=>e.id === this.approveTextbookForm.controls.publisherId.value)?.name;
        console.log(" courseName "+courseName)
        console.log(" subjectName "+subjectName)
        console.log(" publisherName "+publisherName)
        if(!courseName || !subjectName || !publisherName){
            return;
        }

        this.quoteService.getTextbookDetails(courseName,subjectName,publisherName).subscribe((res:any[]) => {
            this.textbooks = res;
        })
    }

    getSubjects(){
        this.quoteService.getPreferedPublishers(this.textbookData.courseName).subscribe((res:any[]) => {
            this.subjects = res;
        })
    }

    getGrade(){
        this.quoteService.getCourses().subscribe((res:any[]) => {
            this.courses = res;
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
        
        if (this.approveTextbookForm.controls.publisherId.value == null) {
            return false;
        }
        if (this.approveTextbookForm.invalid) {
            return;
        }

        this.spinner.show();
        this.textbookData.status = "Approved";
        this.textbookData.publisherId = this.approveTextbookForm.controls.publisherId.value;

        const approveTextbookForm = {...this.approveTextbookForm.value};
        //approveTextbookForm.courseName = this.courses.find(e=>e.courseId === this.approveTextbookForm.controls.courseId.value).courseName;
        //approveTextbookForm.subjectName = this.subjects.find(e=>e.id === this.approveTextbookForm.controls.subjectId.value).name;
        approveTextbookForm.publisherName = this.pubworkData.find(e=>e.id === this.approveTextbookForm.controls.publisherId.value).name;

        this.quoteService.updateTextBooksAccept(this.textbookData.id,approveTextbookForm).subscribe((res:any[]) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        },err=>{
            this.spinner.hide();
        })
       
        
    }
}
