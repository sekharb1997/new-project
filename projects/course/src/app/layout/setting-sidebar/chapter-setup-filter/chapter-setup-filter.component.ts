import { Component, EventEmitter, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { CourseService } from "../../../core/service";

@Component({
    selector: 'chapter-setup-filter',
    templateUrl: "./chapter-setup-filter.component.html",
    styleUrls: ["chapter-setup-filter.component.scss"],
})
export class ChapterSetupFilterComponent {

    reportForm: FormGroup;
    courses: any [];
    classes: any = [];
    subjects: any = [];

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();


    constructor(private formBuilder: FormBuilder, private courseService: CourseService) {
        this.getCourses();
        this.createForm();
    }

    getCourses() {
        this.courseService.getCourses().subscribe(res => {
            if (res) {
                this.courses = res;
            } else {
                this.courses = [];
            }
        })
    }

    getClassesByCourseId(event) {
        if (event && event.courseId) {
            this.courseService.getClassesByCourseId(event.courseId).subscribe(res => {
                if (res) {
                    this.classes = res;
                } else {
                    this.classes = [];
                }
            })
        }
    }

    getSubjectsByClassId(event) {
        if (event && event.courseId && event.gradeId) {
            this.courseService.getSubjectsByClassId(event.courseId, event.gradeId).subscribe(res => {
                if (res) {
                    this.subjects = res;
                } else {
                    this.subjects = [];
                }
            })
        }
    }

    private createForm() {
        this.reportForm = this.formBuilder.group({
            course: [null, [Validators.required]],
            className: [null, [Validators.required]],
            subject: [null, [Validators.required]]
        });
    }

    generateReport() {
        if (this.reportForm.invalid) {
            return;
        }
        const formValue = this.reportForm.value;
        this.reportClick.emit(formValue);
    }

}
