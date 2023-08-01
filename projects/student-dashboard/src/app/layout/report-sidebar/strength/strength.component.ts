import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";

@Component({
    selector: 'strength-report-filter',
    templateUrl: "./strength.component.html",
    styleUrls: ["strength.component.scss"],
})
export class StrengthReportFilterComponent implements OnInit {

    @Input()
    academicYears: string[] = [];

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmStrength: FormGroup;
    filtertype = ["Gender", "Boarding Type"];

    constructor(private formBuilder: FormBuilder) {
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm() {
        this.frmStrength = this.formBuilder.group({
            academicYear: ["2019-20", [Validators.required]],
            selectedType: [null, [Validators.required]],
        });
    }

    generateReport() {
        if (this.frmStrength.invalid) {
            return;
        }
        const formValue = this.frmStrength.value;
        this.reportClick.emit(formValue);
    }

}
