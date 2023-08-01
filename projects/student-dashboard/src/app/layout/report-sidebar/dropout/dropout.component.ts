import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
    selector: 'dropout-report-filter',
    templateUrl: "./dropout.component.html",
    styleUrls: ["dropout.component.scss"],
})
export class DropOutReportFilterComponent implements OnInit {

    @Input()
    academicYears: string[] = [];

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmDropout: FormGroup;

    constructor(private formBuilder: FormBuilder) {
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm() {
        this.frmDropout = this.formBuilder.group({
            academicYear: ["2019-20"],
        });
    }


    generateReport() {
        if (this.frmDropout.invalid) {
            return;
        }
        const data = { "academicYear": this.frmDropout.value.academicYear };
        this.reportClick.emit(data);
    }

}
