import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService, ThemeHelpersService } from "projects/common/src/public-api";
import { Classroom, Course } from "models";
import { SchoolService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-class.component.html",
    styleUrls: ["add-edit-class.component.scss"],
})
export class AddEditClassComponent implements OnInit {
    classData: Classroom;
    classroomForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;
    defaultCourses: any = [];

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private schoolService: SchoolService,
        private messageService: MessageService,
        public themeHelper: ThemeHelpersService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.getDefaultCourses();
        this.isEdit = this.classData.courseId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.classroomForm.get("isActive").value;
    }

    getDefaultCourses() {
        this.schoolService.getDefaultCourses().subscribe((response) => {
            this.defaultCourses = response;
        }, (error) => {
            this.defaultCourses = [];
        });
    }

    private createForm() {
        this.classroomForm = this.formBuilder.group({
            courseName: [null, [Validators.required]],
            masterName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const classData: any = { ...this.classData };
        classData.isActive = classData.isActive === "Y";
        this.classroomForm.patchValue(classData);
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
        if (this.classroomForm.invalid) {
            return;
        }
        const formValue: any = new Course(this.classroomForm.value);
        const data: any = this.classData;
        data.isActive = formValue.isActive ? "Y" : "N";
        data.courseName = formValue.courseName;
        data.masterName = formValue.masterName;
        this.spinner.show();
        const classroomCall = this.isEdit ? this.schoolService.updateClassroom(data) : this.schoolService.addClassroom(data);
        classroomCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
                if (this.isEdit) {
                    console.log('in if');
                    this.themeHelper.updateListener('update:class', this.classData);
                }
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error?.error?.message;
                }
            }
        );
    }
}
