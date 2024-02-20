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

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditOnBoardingComponent implements OnInit {
    onBoardingData: any;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    onBoardingForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    instituteData: any[] = [];
    educationBoardData: any[] = [];
    academicYearData: any[] = [];
    isAddress = false;
    isPostalCode = false;

    constructor(
        private quoteService: QuoteService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private lookupService: LookupService
    ) {
        this.createForm();
        this.getInstituteType();
        this.getEducationBoard();
        this.getAcademicYear();
    }

    ngOnInit() {
        this.isEdit = this.onBoardingData && this.onBoardingData.schoolId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private setFormData() {
        const onBoardingData: any = { ...this.onBoardingData };
        // const data = {
        //     sprintId: sprintData.sprintId,
        //     sprintName: sprintData.sprintName,
        //     deptName: this.department,
        //     startDate: sprintData.startDate ? DateUtility.stringToDate(sprintData.startDate) : '',
        //     endDate: sprintData.endDate ? DateUtility.stringToDate(sprintData.endDate) : '',
        //     retrospectPoints: sprintData.retrospectPoints,
        //     goals: sprintData.goals,
        //     achievements: sprintData.achievements,
        //     status: sprintData.status
        // };
        this.onBoardingForm.patchValue(onBoardingData);
    }

    private getInstituteType() {
        this.lookupService.lookupDefaultSetUp(LookupCategory.INSTITUTE_TYPE).subscribe(result => {
            if (result) {
                this.instituteData = result;
            }
        })
    }

    private getEducationBoard() {
        this.lookupService.lookupDefaultSetUp(LookupCategory.EducationBoard).subscribe(result => {
            if (result) {
                this.educationBoardData = result;
            }
        })
    }

    private getAcademicYear() {
        this.lookupService.lookupDefaultSetUp(LookupCategory.ACADEMIC_YEAR).subscribe(result => {
            if (result) {
                this.academicYearData = result;
            }
        })
    }

    private createForm() {
        this.onBoardingForm = this.formBuilder.group({
            schoolId: [],
            schoolName: ["", Validators.required],
            schoolCd: [window.sessionStorage.getItem(CommonConstant.orgCode)],
            instituteType: ["", Validators.required],
            currentAcademicYear: ["", Validators.required],
            educationBoard: ["", Validators.required],
            schoolRegistrationNumber: ["", [Validators.required]],
            establishedYear: ["", [Validators.required]],
            schoolEmailId: ["", [Validators.required]],
            schoolContactNumber: ["", [Validators.required, ValidationService.phoneNoValidator]],
            representativeFirstName: ["", Validators.required],
            representativeLastName: ["", Validators.required],
            representativeRoleName: ["", Validators.required],
            representativeEmail: ["", Validators.required],
            representativeMobile: ["", [Validators.required, ValidationService.phoneNoValidator]],
            streetAddress: ["", Validators.required],
            cityNm: [""],
            district: [""],
            state: [""],
            postalCd: ["", Validators.required],
            isActive: ["Y"]
        });
    }

    focusOnLabel(selector) {
        document.getElementById(selector).focus()
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.onBoardingForm.controls['currentAcademicYear'].value == null || this.onBoardingForm.controls['currentAcademicYear'].value == '') {
            return false;
        }
        if (this.onBoardingForm.invalid) {
            return;
        }
        this.spinner.show();
        const schoolRequestCall = this.isEdit
            ? this.quoteService.updateSchool(this.onBoardingForm.value)
            : this.quoteService.addSchool(this.onBoardingForm.value);

        schoolRequestCall
            .subscribe(
                () => {
                    this.spinner.hide();
                    this.toastr.success('Request has been submitted successfully.','Success');
                },
                (error) => {
                    this.spinner.hide();
                    if (error.status === 400) {
                        this.error = error['error'].message;
                    } else if (error.status === 406) {
                        this.error = error['error'].message;
                    } else {
                        this.error = 'Error while creating onboard institute';
                    }
                }
            );
    }
}
