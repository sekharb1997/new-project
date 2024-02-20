import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService } from "projects/common/src/public-api";
import { Classroom, Course } from "models";
import { SchoolService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-section.component.html",
    styleUrls: ["add-edit-section.component.scss"],
})
export class AddEditSectionComponent implements OnInit {
    classData: Course;
    sectionData: Classroom;
    sectionDataList: Classroom[];
    sectionForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;
    isSchool: boolean;
    academicYear: any;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private schoolService: SchoolService,
        private messageService: MessageService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {

    }

    ngOnInit() {
        this.isEdit = this.sectionData.classroomId ? true : false;
        this.isSchool = this.classData.isSchool
        this.sectionDataList = this.classData.classroomsList;
        this.createForm();
    }

    private getSectionData() {
        this.schoolService.getSection(false, this.classData.courseId).subscribe((result) => {
            if (result) {
                this.sectionDataList = result;
            }
        });
    }

    get isActive() {
        return this.sectionForm.get("isActive").value;
    }

    private createForm() {
        console.log(this.classData.isSchool);
        if (this.classData.isSchool) {
            this.sectionForm = this.formBuilder.group({
                classroomId: [null],
                classroomName: [null, [Validators.required]],
                refSectionId: [null],
                isActive: [true],
            });
        } else {
            this.sectionForm = this.formBuilder.group({
                classroomId: [null],
                classroomName: [null, [Validators.required]],
                deptId: [null, [Validators.required]],
                degreeId: [null, [Validators.required]],
                degreeName: [null, [Validators.required]],
                deptName: [null, [Validators.required]],
                refSectionId: [null],
                isActive: [true],
            });
        }

        this.setFormData();
    }

    private setFormData() {
        const sectionData: any = { ...this.sectionData };
        if (sectionData.isActive) {
            sectionData.isActive = sectionData.isActive === "Y" ? true : false;
        } else {
            sectionData.isActive = true;
        }
        this.sectionForm.patchValue(sectionData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        console.log(this.sectionForm.value);
        if (this.sectionForm.invalid) {
            return;
        }
        const formValue: any = new Classroom(this.sectionForm.value);
        const data: any = {};
        data.isActive = formValue.isActive ? "Y" : "N";
        data.classroomId = this.sectionData.classroomId;
        data.classroomName = formValue.classroomName;
        data.courseId = this.classData.courseId;
        if (!this.classData.isSchool) {
            data.deptId = this.classData.deptId;
            data.deptName = this.classData.departmentName;
            data.degreeId = this.classData.degreeId;
            data.degreeName = this.classData.degreeName;
        }
        this.spinner.show();
        const classroomCall = this.isEdit ? this.schoolService.updateSection(data) : this.schoolService.addSection(data);
        classroomCall.subscribe(
            (result) => {
                this.schoolService.getCurrentAcademicYear().subscribe(res => {
                    if (res) {
                        this.academicYear = res['academicYear'];
                        if(!this.isEdit && this.sectionForm.value['refSectionId']) {
                            this.schoolService.copyFeeSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                            this.schoolService.copyShiftSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                            this.schoolService.copySubjectSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                            this.schoolService.copySkillSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                            this.schoolService.copyExamSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                            this.schoolService.copyReportCardSetupFromRefClassroom(result.classroomId, this.sectionForm.value['refSectionId'], this.academicYear).subscribe();
                        }
                    }
                }, err => {
                    this.spinner.hide();
                });
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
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
