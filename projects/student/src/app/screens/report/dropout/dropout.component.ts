import { Component, OnInit, ViewChild } from "@angular/core";
import { AcademicYearDropdown, StudentDropOut, StudentDropOutPaginate } from "models";
import { FormBuilder, FormGroup } from "@angular/forms";
import { CommonUtility, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { StudentService } from '@student-core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    templateUrl: "./dropout.component.html",
    styleUrls: ["dropout.component.scss"],
})
export class DropOutReportComponent implements OnInit {
    studentDropOutDataResponse: StudentDropOutPaginate;
    studentDropOutData: StudentDropOut[] = [];
    studentForm: FormGroup;
    academicYearsList: AcademicYearDropdown[] = [];
    currentAcademicYear: string;
    academicYearOptions: any[] = [];
    columnMetaInfo: any;
    search = {
        size: 10,
        page: 0,
    };
    total: any;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private formBuilder: FormBuilder,
        private lookupService: LookupService,
        private studentService: StudentService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getAcademicYears();
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.studentDropOutData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getStudentDropOutData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getStudentDropOutData();
        })
    }

    private setFormData(params) {
        let temp = {
            academicYear: params.academicYear
        }
        this.studentForm.patchValue(temp);
    }

    private createForm() {
        this.studentForm = this.formBuilder.group({
            academicYear: ["2019-20"],
        });
    }

    private getAcademicYears() {
        this.lookupService.getAcademicYears().subscribe((result) => {
            this.academicYearOptions = result;
            this.currentAcademicYear = this.academicYearOptions[0];
        });
    }

    public getStudentDropOutData(page: Number | any = 0) {

        if (!this.studentForm.value.academicYear) {
            this.toastr.error('Please select Academic Year to continue');
            return;
        }
        const academicYear = { "academicYear": this.studentForm.value.academicYear, "page": page };
        const pagination = { ...this.search, ...academicYear };
        this.spinner.show();
        this.studentService.getStudentDropOutData(pagination).subscribe((result: any) => {
            this.studentDropOutDataResponse = result;
            this.studentDropOutData = result.content;
            this.total = result.totalElements;
            const responseLength = result.content?.length;
            if (responseLength) {
                if (responseLength === (this.selectedPageSize ?? 10)) {
                    this.pageSizes = [10, 20, 50, 100];
                    this.selectedPageSize = responseLength;
                } else {
                    this.pageSizes = [10, 20, 50, 100, result.totalElements];
                    this.selectedPageSize = result.totalElements;
                }
            }
            this.spinner.hide();
        });
    }

    statusChanged() {
        this.studentForm.updateValueAndValidity();
        this.getStudentDropOutData();
    }

    export() {

        const academicYear = { "academicYear": this.studentForm.value.academicYear, "page": 0 };
        const pagination = { ...this.search, ...academicYear };
        pagination.size = this.total;
        this.spinner.show();
        this.studentService.getStudentDropOutData(pagination).subscribe((result: any) => {
            const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Drop Out Report");
            this.spinner.hide();
            this.search.size = 10;
        });


    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
