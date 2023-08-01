import { AssessmentService } from "@academic-core";
import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'grade-setting-filter',
    templateUrl: "./grade-setup.component.html",
    styleUrls: ["grade-setup.component.scss"],
})
export class GradeSetupFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmRequest: FormGroup;
    subjectsList: any[];

    constructor(
        private formBuilder: FormBuilder,
        private assessmentService: AssessmentService) {
        this.createForm();
    }



    ngOnInit() {
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            classroomId: [null],
            subjectId: [null],
        });
    }

    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item);
        this.getSubjects();
    }

    generateReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            classroomId: formValue.classroomId,
            subjectId: formValue.subjectId
        });
    }

    private getSubjects() {
        const data = {
            classroomId: this.frmRequest.value?.classroomId,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            this.subjectsList = res;
        });
    }
}
