import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { AcademicYear, AcademicYearStatus, SchoolSubject } from "models";
import { QuoteService } from "../../../core";
import { CommonConstant } from "@student-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./change-current-year-add-edit-popup.component.html",
    styleUrls: ["change-current-year-add-edit-popup.component.scss"],
})
export class AddEditChangeCurrentYearComponent implements OnInit {

    onClose: Subject<boolean> = new Subject();
    frmacademicYearSetup: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    futureAcademicYears:Array<any>;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private QuoteService: QuoteService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.createForm();
        this.getFutureAcademicYears();
    }

    private createForm() {
        this.frmacademicYearSetup = this.formBuilder.group({
            academicYearId:[null]
        });
    }

    private getFutureAcademicYears (){
        this.QuoteService.getFutureAcademicYears().subscribe(result=>{
            this.futureAcademicYears = result;
            this.frmacademicYearSetup.patchValue({academicYearId:(this.futureAcademicYears.length>0)?this.futureAcademicYears[0].academicYearId:null});
        })
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.close();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmacademicYearSetup.invalid) {
            return;
        }
        const formValue = this.frmacademicYearSetup.value;

        const data = this.futureAcademicYears.find(e=>e.academicYearId==formValue.academicYearId);
        data.recordStatus = "CURRENT";//hardcode value
        
        const feedbackRequestCall = this.QuoteService.changeCurrentYear(data);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
