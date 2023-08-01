import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from '@student-core';
import { Student, StudentField } from 'models';
import { ActivatedRoute } from '@angular/router';
import { ExcelExportService } from "projects/common/src/lib";

@Component({
    templateUrl: "./missing-information.component.html",
    styleUrls: ["missing-information.component.scss"],
})
export class MissingInformationComponent implements OnInit {

    studentData: Student[] = [];
    editing = {};
    filterlist: StudentField[] = [];
    loading: boolean;
    fieldName: string;
    displayValue: string;
    fieldType: string;
    lookupFieldName: string;
    search: { [key: string]: any } = {
        orderBy: "studentProfileId",
        direction: "desc"
    };
    total: number;
    classroomId: number = null;

    constructor(
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService
    ) { }

    ngOnInit() {
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.classroomId = +params.classroomId;
            this.fieldName = params.fieldName;
            this.getFieldsData();

        })
    }

    fieldChanged($event) {
        if ($event && $event !== 'undefined') {
            this.displayValue = $event['displayValue'];
            this.fieldType = $event['fieldType'];
            this.lookupFieldName = $event['lookupFieldName'];
            this.getStudentInfo();
        }
    }

    private getStudentInfo() {
        if (!this.classroomId || !this.fieldName) {
            return;
        }
        const params = {
            classroomId: this.classroomId,
            fieldName: this.fieldName
        }
        this.search = { ...this.search, ...params };
        this.loading = true;
        this.spinner.show();
        this.studentService.getStudentMissingData(this.search).subscribe((result) => {
            this.studentData = result as any;
            this.total = this.studentData.length;
            this.loading = false;
            // told to remove pagination on this page on 24th feb 4062
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
        });
    }

    onView() {
        if (this.fieldName) {
            const field = this.filterlist.find(x => x.fieldName === this.fieldName);
            this.fieldChanged(field);
        }
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
    }

    getFieldsData() {
        this.studentService.getStudentMissingFields().subscribe((res) => {
            this.filterlist = res;

            if (this.fieldName) {
                const field = this.filterlist.find(x => x.fieldName === this.fieldName);
                this.fieldChanged(field);
            }
        });
    }

    classroomChanged(item: number) {
        this.classroomId = item;
        this.getStudentInfo();
    }

    export() {
        const data: any[] = this.studentData.map((x, index) => {
            const temp = {
                "S.No": index + 1,
                "Roll Number": x["rollNbr"],
                "Admission Number": x["admissionNumber"],
                "Student Name": x['firstName'] + ' ' + x['lastName'],
            };
            temp[this.displayValue] = x['value'];
            return temp;
        });
        this.exportService.exportAsExcelFile(data, "Missing Information Report");
    }
}
