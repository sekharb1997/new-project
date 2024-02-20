import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators, FormArray } from "@angular/forms";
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

    textbookData: any;

    pubForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    pubworkData: any[] = [];

    courses: any[] = [];
    subjects: any[] = [];
    textbooks: any[] = [];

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
        this.getSubjects();
        this.getGrade();
        this.setFormData();
    }

    get textbookFormArray() {
        return this.pubForm.get("textbookFormArray") as FormArray;
    }

    deleteTextbookFormArray(i:any){
        this.textbookFormArray.removeAt(i);
    }

    addTextbookFormArray(i:any) {
        const prevValues = this.pubForm.get("textbookFormArray").value[i];
        
        this.textbookFormArray.push(
            this.formBuilder.group({
                courseId: [prevValues.courseId, Validators.required],
                textbookName: [prevValues.textbookName, Validators.required],
                mrp: [prevValues.mrp, Validators.required],
                aksharProposedDiscount: [prevValues.aksharProposedDiscount, Validators.required],
                studentDiscount: [prevValues.studentDiscount, Validators.required],
                subjectId: [prevValues.subjectId, Validators.required],
            }),
        );
    }

    private setFormData() {
        const textbookData: any = { ...this.textbookData };
        this.pubForm.patchValue(textbookData);
    }

    private createForm() {
        this.pubForm = this.formBuilder.group({
            publisherName: ["", Validators.required],
            executiveName: ["", Validators.required],
            executiveContact: ["", Validators.required],
            textbookFormArray: this.formBuilder.array([
                this.formBuilder.group({
                    courseId: ["", Validators.required],
                    textbookName: ["", Validators.required],
                    mrp: ["", Validators.required],
                    aksharProposedDiscount: ["", Validators.required],
                    studentDiscount: ["", Validators.required],
                    subjectId: ["", Validators.required],
                })
            ])
        });

    }

    getSubjects() {
        this.quoteService.getPreferedPublishers(this.textbookData.courseName).subscribe((res: any[]) => {
            this.subjects = res;
        })
    }

    getGrade() {
        this.quoteService.getCourses().subscribe((res: any[]) => {
            this.courses = res;
        })
    }

    copy(inputElement) {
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

        if (this.pubForm.controls.publisherName.value == null) {
            return false;
        }
        if (this.pubForm.invalid) {
            return;
        }

        this.spinner.show();

        const pubForm = { ...this.pubForm.value };
        pubForm.schoolCode = window.sessionStorage.getItem('orgCode');
        pubForm.schoolName = window.sessionStorage.getItem('school');

        const textbookfollowup = [];
        pubForm.textbookFormArray.forEach(e => {
            const obj = { ...e };
            obj.executiveContact = pubForm.executiveContact;
            obj.executiveName = pubForm.executiveName;
            obj.publisherName = pubForm.publisherName;
            obj.supplierName = pubForm.publisherName;
            obj.schoolCode = window.sessionStorage.getItem('orgCode');
            obj.schoolName = window.sessionStorage.getItem('school');
            obj.courseName = this.courses.find(f => e.courseId === f.courseId).courseName;
            obj.subjectName = this.subjects.find(f => e.subjectId === f.id).name;

            textbookfollowup.push(obj);
        })

        delete pubForm.textbookFormArray;

        this.quoteService.addPublisher(pubForm).subscribe((res: any[]) => {
            this.quoteService.addPendingTextBooksSchool(textbookfollowup).subscribe((res: any[]) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            }, err => {
                this.toastr.error(err.error.message, err?.error?.status);
                this.spinner.hide();
            })
        }, err => {
            this.toastr.error(err.error.message, err?.error?.status);
            this.spinner.hide();
        })

    }
}
