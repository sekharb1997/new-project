import { Component, OnInit } from "@angular/core";
import { MessageService, DateUtility, LookupService, DefaultDateOption, } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { StudentService } from '@student-core';
import { LookupCategory, StudentField } from 'models';

@Component({
    templateUrl: "./bulk-update.component.html",
    styleUrls: ["bulk-update.component.scss"],
})
export class BulkUpdateComponent implements OnInit {
    studentData: any = [];
    editing = {};
    filterlist: StudentField[] = [];
    lookuplist: string[] = [];
    dropdownlist: string[] = [];
    loading: boolean;
    selectedFilter: StudentField;
    lookupCategory: any = LookupCategory;
    search: { [key: string]: any } = {
        orderBy: "studentProfileId",
        direction: "desc"
    };
    total: number;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    date: any;
    searchParams: Record<string, string | number> = {
        classroomId: 0,
        fieldName: null
    }
    isEdit: boolean = true;

    constructor(
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private lookupService: LookupService) { }

    ngOnInit() {
        this.getFieldData();
    }

    getLookUpData(lookupFieldName) {
        this.lookupService.lookup(LookupCategory[lookupFieldName]).subscribe((x) => {
            this.lookuplist = x;
        });
    }

    getDropDownData(lookupFieldName) {
        this.lookupService.lookup(LookupCategory[lookupFieldName]).subscribe((x) => {
            this.dropdownlist = x;
        });
    }

    getStudentMissingData() {
        if(this.searchParams.classroomId == null || this.searchParams.classroomId == 0) {
            this.messageService.error(400, 'Error', 'Please select classroom');
            return;
        }
        if(this.searchParams.fieldName == null || this.searchParams.fieldName == '') {
            this.messageService.error(400, 'Error', 'Please select missing fields');
            return;
        }
        this.loading = true;
        this.spinner.show();
        this.editing['-value'] = false;
        this.isEdit = true;
        this.selectedFilter = this.filterlist.find(x => x.fieldName === this.searchParams.fieldName);
        this.studentService.getStudentMissingData(this.searchParams).subscribe((result) => {
            this.studentData = result;
            this.total = this.studentData.length;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if(error.status === 400) {
                if(this.searchParams.classroomId == null || this.searchParams.classroomId == 0) {
                    this.messageService.error(400, 'Error', 'Please select classroom');
                    return;
                }
                if(this.searchParams.fieldName == null || this.searchParams.fieldName == '') {
                    this.messageService.error(400, 'Error', 'Please select missing fields');
                    return;
                }
            }
            this.studentData = [];
        });
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
    }

    getFieldData() {
        this.studentService.getStudentMissingFields().subscribe((res) => {
            this.filterlist = res;
        });
    }

    updateValue(event, cell, rowIndex) {
        if(this.selectedFilter?.fieldName === 'MOBILE_PRIMARY' || this.selectedFilter?.fieldName === 'MOBILE_SECONDARY') {
            if (!event.target.value || String(event.target.value).match(/^\d{10}$/)) {
                this.studentData[rowIndex][cell] = event.target.value;
                this.studentData[rowIndex]['isError'] = false;
                this.studentData = [...this.studentData];
            } else {
                return  this.studentData[rowIndex]['isError'] = true;
            }
        } else {
            this.studentData[rowIndex][cell] = event.target.value;
            this.studentData[rowIndex]['isError'] = false;
            this.studentData = [...this.studentData];
        }
    }

    updateSelectValue(event, cell, rowIndex) {
        this.studentData[rowIndex][cell] = event;
        this.studentData = [...this.studentData];
    }

    updateDateValue(event, cell, rowIndex) {
        if (event) {
            this.studentData[rowIndex][cell] = DateUtility.dateToString(event, 'yyyy-MM-DD');
            this.studentData = [...this.studentData];
        }
    }

    cancel() {
        this.isEdit = true;
        this.editing['-value'] = false;
        this.getStudentMissingData();
    }

    openInput() {
        this.isEdit = false;
        this.editing['-value'] = true;
        if(this.selectedFilter?.fieldType == 'Date') {
            if(this.studentData && this.studentData.length > 0) {
                this.studentData.forEach(item => {
                    item['date'] = item['value'] ? new Date(item['value']) : ''
                })
            }
        }
    }

    openDate(event, cell, rowIndex) {
        this.editing['-value'] = true;
        this.studentData[rowIndex][cell] = event.target.value;
    }

    openLookUp(cell, lookupFieldName) {
        this.editing['-value'] = true;
        this.isEdit = false
        this.getLookUpData(lookupFieldName);

    }

    openDropDown(cell, lookupFieldName) {
        this.editing['-value'] = true;
        this.isEdit = false
        this.getDropDownData(lookupFieldName);
    }

    updateStudentMissingReport() {
        if (this.studentData && this.studentData.length > 0) {
            const isError = this.studentData.filter(ele => ele['isError'] == true);
            if(isError && isError.length > 0) {
                return;
            }
            this.loading = true;
            this.spinner.show();
            this.studentService.UpdateStudentMissingData(this.searchParams, this.studentData).subscribe((result) => {
                this.editing['-value'] = false;
                this.isEdit = true;
                this.studentData = result;
                this.total = this.studentData.length;
                this.loading = false;
                this.spinner.hide();
                this.messageService.success('Student Missing Data', 'Data Updated Successfully');
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
            });
        } else {
            this.messageService.error(400, 'Student Missing Data', 'Please select missing field.');
        }
    }

    editStudentMissingReport() {

    }

    classroomChanged(item: number) {
        this.searchParams.classroomId = item;
    }
}
