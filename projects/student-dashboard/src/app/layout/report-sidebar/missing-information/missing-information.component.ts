import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { StudentService } from '@student-core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
    selector: 'missing-information-report-filter',
    templateUrl: "./missing-information.component.html",
    styleUrls: ["missing-information.component.scss"],
})
export class MissingInformationReportFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    filterlist: any = [];
    frmMissingReport: FormGroup;
    classroomId: number = null;

    constructor(private formBuilder: FormBuilder, private studentService: StudentService) {
        this.createForm();
    }

    ngOnInit() {
        this.getMissingInfoData();
    }

    private createForm() {
        this.frmMissingReport = this.formBuilder.group({
            fieldName: [null, [Validators.required]]
        })
    }

    generateReport() {
        if (this.frmMissingReport.invalid) {
            return;
        }
        const formValue = this.frmMissingReport.value;
        this.reportClick.emit({
            fieldName: formValue.fieldName,
            classroomId: this.classroomId
        });
    }

    private getMissingInfoData() {
        this.studentService.getStudentMissingFields().subscribe((res) => {
            this.filterlist = res;
        });
    }

    classroomChanged(item: number) {
        this.classroomId = item;
    }
}
