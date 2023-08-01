import { Component, EventEmitter, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";

@Component({
    selector: 'birthday-report-filter',
    templateUrl: "./birthday.component.html",
    styleUrls: ["birthday.component.scss"],
})
export class BirthdayReportFilterComponent {

    reportForm: FormGroup;

    bsConfig = {
        ...DefaultDateOption,
    };

    reportTypeOptions = ["Current week", "Monthly Report"];

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private formBuilder: FormBuilder,) {
        this.createForm();
    }

    private createForm() {
        const dateObj = new Date();
        this.reportForm = this.formBuilder.group({
            reportType: ["Current week", [Validators.required]],
            fromDate: [dateObj],
            toDate: [dateObj],
        });
    }

    generateReport() {
        if (this.reportForm.invalid) {
            return;
        }

        let toDate = new Date();
        const formValue = this.reportForm.value;
        let fromDate = DateUtility.addDays(toDate, -7);
        if (formValue.reportType === "Monthly Report") {
            fromDate = DateUtility.addMonths(toDate, -1);
        } else if (formValue.reportType === 'Date Range') {
            let searchParams = { ...formValue };
            fromDate = searchParams.fromDate;
            toDate = searchParams.toDate;
        }
        const result: Record<string, string> = {
            reportType: formValue.reportType,
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate),
        }
        this.reportClick.emit(result);
    }

}
