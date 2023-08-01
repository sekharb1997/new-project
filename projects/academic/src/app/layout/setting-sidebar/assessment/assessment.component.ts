import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';
import { AssessmentCategory } from 'models';
import { AssessmentService } from '@academic-core';

@Component({
    selector: 'assessment-setting-filter',
    templateUrl: "./assessment.component.html",
    styleUrls: ["assessment.component.scss"],
})
export class AssessmentFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    areaList: any[] = [
        { id: "Scholastic", value: "Scholastic" },
        { id: "CoScholastic", value: "CoScholastic" },
        { id: "Discipline", value: "Discipline" },
    ];

    filterList: any[] = [
        { id: "Active", value: true },
        { id: "In Active", value: false },
    ];

    assessmentForm: FormGroup;

    // subject: string;
    subjectsList: any[];

    categoriesList: AssessmentCategory[] = [];
    selectedCategory: AssessmentCategory;

    showInactive = {
        category: true,
        subCategory: true,
        skill: true,
    };

    constructor(private formBuilder: FormBuilder, private assessmentService: AssessmentService) {
        this.createForm();
    }

    ngOnInit() {
        //this.getEmployeeMissingField();
    }

    private createForm() {
        this.assessmentForm = this.formBuilder.group({
            area: [null],
            subject: [null],
            classroomId: [null]
        });
    }

    private resetPage() {
        this.selectedCategory = null;
        this.categoriesList = [];
    }

    get classroomId() {
        return this.assessmentForm.get("classroomId").value;
    }

    get area() {
        return this.assessmentForm.get("area").value;
    }

    get subject() {
        return this.assessmentForm.get("subject").value;
    }

    private getSubjects() {
        const data = {
            classroomId: this.classroomId,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            this.subjectsList = res;
        });
    }

    getCategories() {
        const data = {
            area: this.area,
            showInactive: this.showInactive.category ? "" : this.showInactive.category,
        };
        this.assessmentService.getAssessmentCategories(data).subscribe(
            (res) => {
                this.categoriesList = res;
            },
            (error) => {
                this.resetPage();
            }
        );
    }

    classroomChangeEvent(item: number) {
        //this.classroomId = item;
        this.assessmentForm.get("classroomId").setValue(item)
        this.resetPage();
        if (this.area) {
            this.getCategories();
            if (this.area === "Scholastic" || this.area === "CoScholastic") {
                this.getSubjects();
            }
        }
    }

    areaChangeEvent() {
        this.getCategories();
    }

    generateReport() {
        if (this.assessmentForm.invalid) {
            return;
        }
        const formValue = this.assessmentForm.value;
        this.reportClick.emit({
            area: formValue.area,
            subject: formValue.subject,
            classroomId: formValue.classroomId
        });
    }
}
