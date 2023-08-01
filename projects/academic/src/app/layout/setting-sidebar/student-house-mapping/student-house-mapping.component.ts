import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'student-house-mapping-setting-filter',
    templateUrl: "./student-house-mapping.component.html",
    styleUrls: ["student-house-mapping.component.scss"],
})
export class StudentHouseMappingFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmRequest: FormGroup;

    constructor(private formBuilder: FormBuilder) {
        this.createForm();
    }



    ngOnInit() {
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            classroomId: [null],
        });
    }

    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item)
    }

    generateReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            classroomId: formValue.classroomId
        });
    }
}
