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
    templateUrl: "./add-textbook.component.html",
    styleUrls: ["add-textbook.component.scss"],
})
export class AddTextbookComponent implements OnInit {

    textbookData:any;

    textbookForm: FormGroup;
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
        this.setFormData();
    }

    ngOnInit() {
        this.getSubjects();
        this.getGrade();
        this.getPreferedTextbooks();
        this.getTextbooks();
    }

    private setFormData() {
        const textbookData: any = { ...this.textbookData };
        this.textbookForm.patchValue(textbookData);
    }

    private createForm() {
        this.textbookForm = this.formBuilder.group({
            publisherId: ["", Validators.required],
            textbookName: ["", Validators.required],
            mrp: ["", Validators.required],
            studentDiscount: ["", Validators.required],
            courseId: ["", Validators.required],
            aksharProposedDiscount: ["", Validators.required],
            subjectId: ["", Validators.required],
        });

    }

    getPreferedTextbooks(){
        this.quoteService.getPreferedPublishers("Publisher").subscribe((res:any[]) => {
            this.pubworkData = res;
        })
    }

    getTextbooks(){

        const courseName = this.courses.find(e=>e.courseId === this.textbookForm.controls.courseId.value)?.courseName;
        const subjectName = this.subjects.find(e=>e.id === this.textbookForm.controls.subjectId.value)?.name;
        const publisherName = this.pubworkData.find(e=>e.id === this.textbookForm.controls.publisherId.value)?.name;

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

    save() {
        
        // if (this.textbookForm.controls.publisherId.value == null) {
        //     return false;
        // }
        // if (this.textbookForm.invalid) {
        //     return;
        // }

        this.spinner.show();

        this.textbookData.publisherId = this.textbookForm.controls.publisherId.value;

        const approveTextbookForm = {...this.textbookForm.value};
        approveTextbookForm.schoolCode = window.sessionStorage.getItem('orgCode');
        approveTextbookForm.schoolName = window.sessionStorage.getItem('school');
        approveTextbookForm.courseName = this.courses.find(e=>e.courseId === this.textbookForm.controls.courseId.value).courseName;
        approveTextbookForm.subjectName = this.subjects.find(e=>e.id === this.textbookForm.controls.subjectId.value).name;
        approveTextbookForm.publisherName = this.pubworkData.find(e=>e.id === this.textbookForm.controls.publisherId.value).name;
        
        this.quoteService.addTextBooksAccept(approveTextbookForm).subscribe((res:any[]) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        },err=>{
            this.spinner.hide();
        })
       
        
    }
}
