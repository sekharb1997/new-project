import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService, ThemeHelpersService, UploadService } from "projects/common/src/public-api";
import { Classroom, Course } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { CourseService } from "../../../core/service";
import { Images } from "../../../core/constant";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./course-creation.component.html",
    styleUrls: ["course-creation.component.scss"],
})
export class CourseCreationComponent implements OnInit {
    classData: Classroom;
    classroomForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    uploadedImage: File;
    imagePrimary: string = Images.school;
    image: string = '';
    error: string;
    isEdit: boolean;
    classes: any = [];
    subjects: any = [];

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private courseService: CourseService,
        private uploadService: UploadService,
        public themeHelper: ThemeHelpersService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.getClasses();
        this.getSubjects();
        this.isEdit = this.classData.courseId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    getClasses() {
        this.courseService.getCourseClasses().subscribe(res => {
            if (res) {
                this.classes = res;
            } else {
                this.classes = [];
            }
        })
    }

    getSubjects() {
        this.courseService.getCourseSubjects().subscribe(res => {
            if (res) {
                this.subjects = res;
            } else {
                this.subjects = [];
            }
        })
    }

    private createForm() {
        this.classroomForm = this.formBuilder.group({
            courseId: [null],
            courseName: [null, [Validators.required]],
            courseDesc: ['', Validators.required],
            className: [null, Validators.required],
            subjects: [null, Validators.required],
            duration: [''],
            mrp: [null, [Validators.required]],
            imageUrl: [''],
            isActive: ['Y'],
        });
    }

    private setFormData() {
        const classData: any = { ...this.classData };
        if(classData.imageUrl != null && classData.imageUrl != '') {
            this.imagePrimary = classData.imageUrl;
            this.image = classData.imageUrl;
        }
        this.classroomForm.patchValue(classData);
        console.log(this.classroomForm)
    }

    uploadedFile(file: File) {
        const fileName = this.classroomForm.get('courseName').value ? this.classroomForm.get('courseName').value + '_BANNER' : 'COURSE_BANNER';
        this.uploadedImage = file;
        this.uploadService.uploadDocument('OnlineClasses', fileName, '', this.uploadedImage).subscribe(() => {
            const params = {
                module: 'OnlineClasses',
                fileName: fileName
            }
            this.uploadService.getDocument(params).subscribe((data) => {
                this.image = fileName + '.' + file.type.split('/')[1];
            }, err => {
                // this.image = Images.school;
            });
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
        if (this.classroomForm.invalid) {
            return;
        }
        if (this.image != null && this.image != '') {
            this.classroomForm.get('imageUrl').setValue(this.image);
        } else {
            this.toastr.error('Please upload course image', 'Error');
            return;
        }

        this.spinner.show();
        const classroomCall = this.isEdit ? this.courseService.updateCourse(this.classroomForm.value) : this.courseService.addCourse(this.classroomForm.value);
        classroomCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error?.error?.message;
                } else {
                    this.error = 'Error while '+ this.isEdit ? ' updating ' : ' creating ' +' course';
                }
            }
        );
    }
}
