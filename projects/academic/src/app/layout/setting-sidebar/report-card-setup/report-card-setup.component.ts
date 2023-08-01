import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'report-card-setting-filter',
    templateUrl: "./report-card-setup.component.html",
    styleUrls: ["report-card-setup.component.scss"],
})
export class ReportCardSetupFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmRequest: FormGroup;

    constructor(
        private formBuilder: FormBuilder
    ) {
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
