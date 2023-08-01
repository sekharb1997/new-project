import { Component, OnInit, ViewChild } from "@angular/core";
import { Birthday } from "models";
import { FormBuilder, FormGroup } from "@angular/forms";
import { CommonUtility, DefaultDateOption, ExcelExportService, DateUtility } from "projects/common/src/public-api";
import { BsDatepickerConfig, BsDatepickerViewMode } from "ngx-bootstrap/datepicker";
import { StudentService } from '@student-core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    templateUrl: "./birthday.component.html",
    styleUrls: ["birthday.component.scss"],
})
export class BirthdayReportComponent implements OnInit {
    studentBirthdayData: Birthday[] = [];
    studentForm: FormGroup;
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    total: number;
    size: number;
    page: number;
    reportTypeOptions = ["Current week", "Monthly Report"];
    columnMetaInfo: any;
    search = { size: 10, page: 0 };
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    minDate = new Date(new Date().getFullYear(), 0, 1);
    maxDate = new Date(new Date().getFullYear(), 11, 1);

    constructor(private formBuilder: FormBuilder,
        private studentService: StudentService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.studentBirthdayData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getStudentBirthdayData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getStudentBirthdayData();
        })
    }

    private createForm() {
        const dateObj = new Date();
        this.studentForm = this.formBuilder.group({
            reportType: ["Current week"],
            fromDate: [dateObj],
            toDate: [dateObj],
            fromMonth: [new Date()]
        });
    }

    private setFormData(params) {
        let temp = {
            reportType: params.reportType,
            fromDate: new Date(params.fromDate),
            toDate: new Date(params.toDate)
        }
        this.studentForm.patchValue(temp);
    }

    get reportType() {
        return this.studentForm.get("reportType").value;
    }

    onChangeReportType(event) {
        if (event === 'Monthly Report') {
            this.studentForm.value['fromMonth'] = new Date();
        } else if (event === 'Current week') {
            this.studentForm.get('fromMonth').setValue(null);
        }
    }

    private getStudentBirthdayData() {
        let fromDate;
        let toDate;
        let today = new Date();

        if (this.reportType === "Current week") {
            fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
            toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
        } else if (this.reportType === "Monthly Report") {
            fromDate = new Date(this.studentForm.value['fromMonth'].getFullYear(), this.studentForm.value['fromMonth'].getMonth(), 1);
            toDate = new Date(this.studentForm.value['fromMonth'].getFullYear(), this.studentForm.value['fromMonth'].getMonth() + 1, 0);
        } else {
            const formValue = this.studentForm.value;
            let searchParams = { ...formValue };
            fromDate = searchParams.fromDate;
            toDate = searchParams.toDate;
        };
        const pagination = {
            ...this.search,
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate),
            profileType: "student"
        };
        this.spinner.show();
        this.studentService.getStudentBirthdaysReport(pagination).subscribe((result: any) => {
            this.spinner.hide();
            this.studentBirthdayData = result.content;
            this.total = result['totalElements'];
            this.size = result.size;
            this.page = result.number;
            const responseLength = result.content?.length;
            if (responseLength) {
                if (responseLength === (this.selectedPageSize ?? 10)) {
                    this.pageSizes = [10, 20, 50, 100];
                    this.selectedPageSize = responseLength;
                } else {
                    this.pageSizes = [10, 20, 50, 100, responseLength];
                    this.selectedPageSize = responseLength;
                }
            }
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getStudentBirthdayData();
    }

    statusChanged() {
        this.studentForm.updateValueAndValidity();
        this.getStudentBirthdayData();
    }

    export() {
        let fromDate;
        let toDate;
        let today = new Date();

        if (this.reportType === "Current week") {
            fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
            toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
        } else if (this.reportType === "Monthly Report") {
            fromDate = new Date(this.studentForm.value['fromMonth'].getFullYear(), this.studentForm.value['fromMonth'].getMonth(), 1);
            toDate = new Date(this.studentForm.value['fromMonth'].getFullYear(), this.studentForm.value['fromMonth'].getMonth() + 1, 0);
        } else {
            const formValue = this.studentForm.value;
            let searchParams = { ...formValue };
            fromDate = searchParams.fromDate;
            toDate = searchParams.toDate;
        };
        this.search.size = this.total;
        this.search.page = 0;
        const pagination = {
            ...this.search,
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate),
            profileType: "student"
        };
        this.spinner.show();
        this.studentService.getStudentBirthdaysReport(pagination).subscribe((result: any) => {
            this.spinner.hide();
            const data = CommonUtility.exportExcelDataGenerator(result['content'], this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Student Birthday Report");
            this.search.size = 10;
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
