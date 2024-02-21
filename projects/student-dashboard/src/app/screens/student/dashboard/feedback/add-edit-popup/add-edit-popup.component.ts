import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { EmployeeBasicInfo, FeedBackRequest } from "models";
import { StudentService, FeedbackCategory } from "@student-core";
import { EmployeeService } from "@hr-core";
import { NgxSpinnerService } from "ngx-spinner";
import { UserAuthService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-popup.component.html",
    styleUrls: ["add-edit-popup.component.scss"],
})
export class AddEditFeedbackPopupComponent implements OnInit {

    feedbackRequestData: FeedBackRequest;
    onClose: Subject<boolean> = new Subject();
    frmFeedbackRequest: FormGroup;
    studentProfileId: number;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    employees: any = [];

    error: string;
    categoryTypeData: string[] = FeedbackCategory;
    isEditMode: boolean;
    minDate: Date;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private studentService: StudentService,
        private employeeService: EmployeeService,
        private userService: UserAuthService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.loadEmployee();
        this.isEditMode = this.feedbackRequestData.feedbackId ? true : false;
        if (this.isEditMode) {
            this.setFormData();
        }
        this.minDate = new Date();
    }

    private createForm() {
        this.frmFeedbackRequest = this.formBuilder.group({
            feedbackGivenDate: [new Date(), [Validators.required]],
            category: [null, [Validators.required]],
            message: ["", [Validators.required]],
            feedBackGivenById: [this.userService.getEmployeeName(), [Validators.required]],
        });
    }

    private loadEmployee() {
        this.spinner.show();
        this.employeeService.getAllEmployees().subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.employees = res;
            }
        }, error => {
            this.spinner.hide();
        });
    }

    private setFormData() {
        const feedbackRequestData: any = { ...this.feedbackRequestData };
        if (feedbackRequestData.feedbackGivenDate) {
            feedbackRequestData.feedbackGivenDate = DateUtility.stringToDate(feedbackRequestData.feedbackGivenDate);
        }
        if(feedbackRequestData.feedBackGivenBy){
            feedbackRequestData.feedBackGivenById =  feedbackRequestData.feedBackGivenBy
        }
        this.frmFeedbackRequest.patchValue(feedbackRequestData);


        this.frmFeedbackRequest.controls["feedbackGivenDate"].disable();
        this.frmFeedbackRequest.controls["feedbackGivenDate"].updateValueAndValidity();
    }

    employeeTrackByFn(item: EmployeeBasicInfo) {
        return item.employeeProfileId;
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
        if (this.frmFeedbackRequest.invalid) {
            return;
        }
        const formValue = this.frmFeedbackRequest.value;
        const feedbackRequestData: FeedBackRequest = Object.assign(this.feedbackRequestData, formValue, {
            feedbackGivenDate: DateUtility.dateToString(formValue.feedbackGivenDate),
            readFlag: 'N',
            studentProfileId: this.studentProfileId,
            feedBackGivenBy: formValue.feedBackGivenById
        });
        const feedbackRequestCall = this.isEditMode
            ? this.studentService.updateLeaveRequest(feedbackRequestData.feedbackId, feedbackRequestData)
            : this.studentService.addFeedback(feedbackRequestData);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
