import { Component, OnInit, ViewChild } from "@angular/core";
import { Birthday } from "models";
import { EmployeeService } from "@hr-core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { DateUtility, DefaultDateOption, CommonUtility } from "projects/common/src/public-api";
import { BsDatepickerConfig, BsDatepickerViewMode } from "ngx-bootstrap/datepicker";
import { ActivatedRoute } from '@angular/router';
import { ExcelExportService, CommonConstant } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";
import { NgxSpinnerService } from "ngx-spinner";
@Component({
    templateUrl: "./birthday.component.html",
    styleUrls: ["birthday.component.scss"],
})
export class BirthdayReportComponent implements OnInit {
    employeeBirthdayData: Birthday[] = [];
    employeeForm: FormGroup;
    profileType = "Employee";
    columnMetaInfo: any;
    includeProfileImage = false;
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };

    reportTypeOptions = ["Current week", "Monthly Report"];
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    search: { [key: string]: any } = {
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    total: number;
    minDate = new Date(new Date().getFullYear(), 0, 1);
    maxDate = new Date(new Date().getFullYear(), 11, 1);

    constructor(
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService) {
        this.createForm();
    }

    ngOnInit() {
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.employeeBirthdayData = [];
        this.search = { ...this.search, page: 0, size: this.selectedPageSize ?? 10 };
        this.getEmployeeBirthdayData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getEmployeeBirthdayData();
        })
    }

    private createForm() {
        const dateObj = new Date();
        this.employeeForm = this.formBuilder.group({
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
        this.employeeForm.patchValue(temp);
    }

    get reportType() {
        return this.employeeForm.get("reportType").value;
    }

    onChangeReportType(event) {
        if (event === 'Monthly Report') {
            this.employeeForm.value['fromMonth'] = new Date();
        } else if (event === 'Current week') {
            this.employeeForm.get('fromMonth').setValue(null);
        }
        this.search.page = 0;
    }

    private getEmployeeBirthdayData() {
        let fromDate;
        let toDate;
        let today = new Date();

        if (this.reportType === "Current week") {
            fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
            toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
        } else if (this.reportType === "Monthly Report") {
            fromDate = new Date(this.employeeForm.value['fromMonth'].getFullYear(), this.employeeForm.value['fromMonth'].getMonth(), 1);
            toDate = new Date(this.employeeForm.value['fromMonth'].getFullYear(), this.employeeForm.value['fromMonth'].getMonth() + 1, 0);
        } else {
            const formValue = this.employeeForm.value;
            let searchParams = { ...formValue };
            fromDate = searchParams.fromDate;
            toDate = searchParams.toDate;

            if (fromDate != null && toDate != null) {
                if (fromDate > toDate) {
                    this.toastr.error('Please select start date less than end date');
                    return;
                }
            }
        };
        const payload = {
            profileType: this.profileType,
            includeProfileImage: this.includeProfileImage,
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate),
        };
        this.search = { ...this.search, ...payload };
        this.employeeService.getEmployeeBirthdaysReport(this.search).subscribe((result: any) => {
            this.employeeBirthdayData = result['content'];
            this.total = result['totalElements'];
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

    statusChanged() {
        this.employeeForm.updateValueAndValidity();
        this.getEmployeeBirthdayData();
    }

    export() {
        let fromDate;
        let toDate;
        let today = new Date();

        if (this.reportType === "Current week") {
            fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
            toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
        } else if (this.reportType === "Monthly Report") {
            fromDate = new Date(this.employeeForm.value['fromMonth'].getFullYear(), this.employeeForm.value['fromMonth'].getMonth(), 1);
            toDate = new Date(this.employeeForm.value['fromMonth'].getFullYear(), this.employeeForm.value['fromMonth'].getMonth() + 1, 0);
        } else {
            const formValue = this.employeeForm.value;
            let searchParams = { ...formValue };
            fromDate = searchParams.fromDate;
            toDate = searchParams.toDate;
        };
        const payload = {
            profileType: this.profileType,
            includeProfileImage: this.includeProfileImage,
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate),
        };
        this.search.page = 0;
        this.search.size = this.total;
        this.search = { ...this.search, ...payload };
        this.spinner.show();
        this.employeeService.getEmployeeBirthdaysReport(this.search).subscribe((result: any) => {
            this.spinner.hide();
            const report = CommonUtility.exportExcelDataGenerator(result['content'], this.columnMetaInfo);
            this.exportService.exportAsExcelFile(report, "Employee Birthday Report");
            this.search.size = 10;
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getEmployeeBirthdayData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }
}
