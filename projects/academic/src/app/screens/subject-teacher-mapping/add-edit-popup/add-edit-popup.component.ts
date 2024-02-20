import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject, Observable, concat, of } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter } from "rxjs/operators";
import { EmployeeBasicInfo, SchoolSubject } from "models";
import { AcademicSubjectsClassroomService, SubjectSetupService } from "@academic-core";
import { OptionSubject } from '@academic-core';
import { SearchService } from '@student-core';
import { EmployeeService } from "@hr-core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-popup.component.html",
    styleUrls: ["add-edit-popup.component.scss"],
})
export class SubjectTeacherAddEditPopupComponent implements OnInit {

    addEditRequestData: SchoolSubject;
    public val: string;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    studentProfileId: number;
    isFormSubmitted: boolean;
    error: string;
    options: string[] = OptionSubject;
    isEditMode: boolean;

    employees: any = [];
    subjectList: SchoolSubject[];

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private academicService: AcademicSubjectsClassroomService,
        private subjectSetupService: SubjectSetupService,
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getSubjectData();
        this.loadEmployee();
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    get teacherControl() {
        return this.frmRequest.controls["teacher"] as FormGroup;
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            subjectId: [null, [Validators.required]],

            teacher: this.formBuilder.group({
                employeeProfileId: [null]
            }),
            isOptionalSubject: ['N', [Validators.required]],
            includeInExam: ['Y', [Validators.required]]
        });
    }

    private setFormData() {
        const addEditRequestData: any = { ...this.addEditRequestData };
        addEditRequestData['teacher'] = addEditRequestData['teacher'] ? addEditRequestData['teacher'] : '';
        this.frmRequest.patchValue(addEditRequestData);
    }

    private getSubjectData() {
        this.subjectSetupService.get().subscribe(result => {
            this.subjectList = result;
        })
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
        this.isFormSubmitted = true;
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        const addEditRequestData: SchoolSubject = Object.assign(this.addEditRequestData, formValue);
        const feedbackRequestCall = this.isEditMode
            ? this.academicService.update(null, addEditRequestData)
            : this.academicService.add(addEditRequestData);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
