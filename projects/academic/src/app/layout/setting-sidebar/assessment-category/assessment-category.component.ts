import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';
import { AssessmentCategory } from 'models';
import { AssessmentService } from '@academic-core';

@Component({
    selector: 'assessment-category-setting-filter',
    templateUrl: "./assessment-category.component.html",
    styleUrls: ["assessment-category.component.scss"],
})
export class AssessmentCategoryFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    areaList: any[] = [
        { id: "Scholastic", value: "Scholastic" },
        { id: "CoScholastic", value: "CoScholastic" },
        { id: "Discipline", value: "Discipline" },
    ];

    assessmentForm: FormGroup;

    constructor(private formBuilder: FormBuilder, private assessmentService: AssessmentService) {
        this.createForm();
    }

    ngOnInit() {
        //this.getEmployeeMissingField();
    }

    private createForm() {
        this.assessmentForm = this.formBuilder.group({
            area: [null]
        });
    }

    get area() {
        return this.assessmentForm.get("area").value;
    }

    generateReport() {
        if (this.assessmentForm.invalid) {
            return;
        }
        const formValue = this.assessmentForm.value;
        this.reportClick.emit({
            area: formValue.area
        });
    }
}
