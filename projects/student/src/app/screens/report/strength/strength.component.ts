import { Component, OnInit, ViewChild } from "@angular/core";
import { AcademicYearDropdown } from "models";
import { FormBuilder, FormGroup } from "@angular/forms";
import { StudentService } from '@student-core';
import { ExcelExportService, LookupService } from 'projects/common/src/lib';
import { NgxSpinnerService } from 'ngx-spinner';
import { ActivatedRoute } from '@angular/router';
import { ColumnMode, DatatableComponent } from "@swimlane/ngx-datatable";

@Component({
    templateUrl: "./strength.component.html",
    styleUrls: ["strength.component.scss"],
})
export class StrengthReportComponent implements OnInit {
    studentStrengthData: any;
    studentStrengthDataArray: any[] = [];
    myArray: any[] = [];
    columns: any[] = [];
    loading: boolean;
    studentForm: FormGroup;
    academicYearsList: AcademicYearDropdown[] = [];
    currentAcademicYear: string;
    academicYearOptions: any[] = [];
    filtertype = ["Gender", "Boarding Type"];
    currentProfileType: string;
    totalStrength: number = 0;
    subTotal1: number = 0;
    subTotal2: number = 0;
    currentPage: number;
    total: number;
    limit: number = 10;
    size: number;
    ColumnMode = ColumnMode;
    @ViewChild(DatatableComponent, { static: false }) table: DatatableComponent;

    constructor(private formBuilder: FormBuilder,
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private lookupService: LookupService,
        private exportService: ExcelExportService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getProfileType();
        this.getAcademicYears();
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.setFormData(params);
            this.getStudentStrengthData();
        });
    }

    private setFormData(params) {
        this.studentForm.patchValue(params);
    }


    prepareSchoolTableData(result: any) {
        let index = 1;
        this.totalStrength = 0;
        this.subTotal1 = 0;
        this.subTotal2 = 0;
        for (const property in result) {
            if (property === "courseList" && result["courseList"]?.length > 0) {
                const classRooms = result["courseList"];
                const arr = [];
                const column = [];
                column.push({
                    prop: 'rowIndex',
                    name: 'S.No.'
                }, {
                    prop: 'className',
                    name: 'Classroom'
                }, {
                    prop: 'sectionName',
                    name: 'Section'
                });
                classRooms.forEach(function (classObj) {
                    if (classObj.classroomList && classObj.classroomList.length > 0) {
                        const sectionList = classObj["classroomList"];
                        sectionList.forEach(function (sectionObj) {
                            let classRoomObj = {};
                            if (sectionObj.boardingList && sectionObj.boardingList.length > 0) {
                                const boardingType = sectionObj["boardingList"];
                                boardingType && boardingType.forEach(function (element) {
                                    classRoomObj[element.name] = element.strength;
                                    if (element.name) {
                                        column.push({
                                            prop: element.name,
                                            name: element.name
                                        });
                                        if (element.name == 'Residential') {
                                            this.subTotal1 += element.strength;
                                        }
                                        if (element.name == 'Semi-Residential') {
                                            this.subTotal2 += element.strength;
                                        }
                                    }
                                }.bind(this));
                            }
                            if (sectionObj.genderList && sectionObj.genderList.length > 0) {
                                const genderList = sectionObj["genderList"];
                                genderList && genderList.forEach(function (element) {
                                    classRoomObj[element.name] = element.strength;
                                    if (element.name) {
                                        column.push({
                                            prop: element.name,
                                            name: element.name
                                        });
                                        if (element.name == 'Male') {
                                            this.subTotal1 += element.strength;
                                        }
                                        if (element.name == 'Female') {
                                            this.subTotal2 += element.strength;
                                        }
                                    }
                                }.bind(this));
                            }
                            classRoomObj['rowIndex'] = index;
                            classRoomObj["className"] = classObj.name;
                            classRoomObj["strength"] = sectionObj.strength;
                            classRoomObj["sectionName"] = sectionObj.name;
                            this.totalStrength += sectionObj.strength;
                            arr.push(classRoomObj);
                            index++;
                        }.bind(this));
                    }
                }.bind(this));
                this.myArray = arr;
                column.push({
                    prop: 'strength',
                    name: 'Total'
                });
                this.columns = column.filter((v, i, a) => a.findIndex(t => (t.prop === v.prop)) === i);
            }
        }
    }

    prepareCollegeTableData(result: any) {
        let index = 1;
        this.totalStrength = 0;
        this.subTotal1 = 0;
        this.subTotal2 = 0;
        const arr = [];
        const column = [];
        column.push({
            prop: 'rowIndex',
            name: 'S.No.'
        }, {
            prop: 'className',
            name: 'Classroom'
        }, {
            prop: 'sectionName',
            name: 'Section'
        }, {
            prop: 'degreeName',
            name: 'Degree'
        }, {
            prop: 'deptName',
            name: 'Department'
        });
        for (const property in result) {
            if (property === "degreeList" && result["degreeList"] && result["degreeList"].length > 0) {
                const degreeList = result["degreeList"];
                degreeList.forEach(function (degreeObj) {
                    if (degreeObj.deptList && degreeObj.deptList.length > 0) {
                        const deptList = degreeObj["deptList"];
                        deptList.forEach(function (deptObj) {
                            for (const property in deptObj) {
                                if (property === "courseList" && deptObj["courseList"] && deptObj["courseList"].length > 0) {
                                    const classRooms = deptObj["courseList"];
                                    classRooms.forEach(function (classObj) {
                                        if (classObj.classroomList && classObj.classroomList.length > 0) {
                                            const sectionList = classObj["classroomList"];
                                            sectionList.forEach(function (sectionObj) {
                                                let classRoomObj = {};
                                                if (sectionObj.boardingList && sectionObj.boardingList.length > 0) {
                                                    const boardingType = sectionObj["boardingList"];
                                                    boardingType && boardingType.forEach(function (element) {
                                                        classRoomObj[element.name] = element.strength;
                                                        if (element.name) {
                                                            column.push({
                                                                prop: element.name,
                                                                name: element.name
                                                            });
                                                            if (element.name == 'Residential') {
                                                                this.subTotal1 += element.strength;
                                                            }
                                                            if (element.name == 'Semi-Residential') {
                                                                this.subTotal2 += element.strength;
                                                            }
                                                        }
                                                    }.bind(this));
                                                }
                                                if (sectionObj.genderList && sectionObj.genderList.length > 0) {
                                                    const genderList = sectionObj["genderList"];
                                                    genderList && genderList.forEach(function (element) {
                                                        classRoomObj[element.name] = element.strength;
                                                        if (element.name) {
                                                            column.push({
                                                                prop: element.name,
                                                                name: element.name
                                                            });
                                                            if (element.name == 'Male') {
                                                                this.subTotal1 += element.strength;
                                                            }
                                                            if (element.name == 'Female') {
                                                                this.subTotal2 += element.strength;
                                                            }
                                                        }
                                                    }.bind(this));
                                                }
                                                classRoomObj['rowIndex'] = index;
                                                classRoomObj["degreeName"] = degreeObj.name;
                                                classRoomObj["deptName"] = deptObj.name;
                                                classRoomObj["className"] = classObj.name;
                                                classRoomObj["strength"] = sectionObj.strength;
                                                classRoomObj["sectionName"] = sectionObj.name;
                                                this.totalStrength += sectionObj.strength;
                                                arr.push(classRoomObj);
                                                index++;
                                            }.bind(this));
                                        }
                                    }.bind(this));
                                }
                            }
                        }.bind(this));
                    }
                }.bind(this));
            }
        }
        this.myArray = arr;
        column.push({
            prop: 'strength',
            name: 'Total'
        });
        this.columns = column.filter((v, i, a) => a.findIndex(t => (t.prop === v.prop)) === i);
    }

    private createForm() {
        this.studentForm = this.formBuilder.group({
            academicYear: ["2019-20"],
            selectedType: [""],
        });
    }

    get academicYear() {
        return this.studentForm.get("academicYear").value;
    }

    get selectedType() {
        return this.studentForm.get("selectedType").value;
    }

    private getAcademicYears() {
        this.lookupService.getAcademicYears().subscribe(
            (result) => {
                this.academicYearOptions = result;
                this.currentAcademicYear = this.academicYearOptions[0];
            });
    }

    getProfileType() {
        this.studentService.getSchoolProfileType().subscribe((x) => {
            this.currentProfileType = x.type;
        });
    }

    private getStudentStrengthData() {
        let params = {};
        params["academicYear"] = this.academicYear;
        if (this.selectedType && this.selectedType != "") {
            if (this.selectedType === "Gender")
                params["byGender"] = true;
            else
                params["byBoardingType"] = true;
        } else {
            params["byGender"] = false;
            params["byBoardingType"] = false;
        }
        this.loading = true;
        this.spinner.show();
        this.studentService.getStudentStrengthData(params).subscribe(
            (result: any) => {
                this.studentStrengthData = result;
                if (this.currentProfileType === 'School') {
                    this.prepareSchoolTableData(result);
                } else if (this.currentProfileType === 'College') {
                    this.prepareCollegeTableData(result);
                }
                this.studentStrengthDataArray.push(result);
                this.loading = false;
                this.spinner.hide();
            },
            () => {
                this.studentStrengthData = [];
                this.loading = false;
                this.spinner.hide();
            });
    }

    statusChanged() {
        this.studentForm.updateValueAndValidity();
        this.getStudentStrengthData();
    }

    download() {
        if (this.selectedType === "Gender") {
            const data: any[] = this.myArray.map((x, index) => {
                const obj = {
                    'S.No.': x.rowIndex,
                    Classroom: x.className,
                    Section: x.sectionName,
                    Female: x.Female,
                    Male: x.Male,
                    Total: x.strength
                }
                return obj;
            });
            this.exportService.exportAsExcelFile(data, "Student Strength Report Data");
        } else {
            let params = {};
            params["academicYear"] = this.academicYear;
            if (this.selectedType && this.selectedType != "") {
                if (this.selectedType === "Gender")
                    params["byGender"] = true;
                else
                    params["byBoardingType"] = true;
            } else {
                params["byGender"] = false;
                params["byBoardingType"] = false;
            }
            this.spinner.show();
            this.studentService.getStudentStrengthData(params).subscribe(
                (result: any) => {
                    if (this.currentProfileType === 'School') {
                        let index = 1;
                        this.totalStrength = 0;
                        this.subTotal1 = 0;
                        this.subTotal2 = 0;
                        for (const property in result) {
                            if (property === "courseList" && result["courseList"]?.length > 0) {
                                const classRooms = result["courseList"];
                                const arr = [];
                                const column = [];
                                column.push({
                                    prop: 'rowIndex',
                                    name: 'S.No.'
                                }, {
                                    prop: 'className',
                                    name: 'Classroom'
                                }, {
                                    prop: 'sectionName',
                                    name: 'Section'
                                });
                                classRooms.forEach(function (classObj) {
                                    if (classObj.classroomList && classObj.classroomList.length > 0) {
                                        const sectionList = classObj["classroomList"];
                                        sectionList.forEach(function (sectionObj) {
                                            let classRoomObj = {};
                                            if (sectionObj.boardingList && sectionObj.boardingList.length > 0) {
                                                const boardingType = sectionObj["boardingList"];
                                                boardingType && boardingType.forEach(function (element) {
                                                    classRoomObj[element.name] = element.strength;
                                                    if (element.name) {
                                                        column.push({
                                                            prop: element.name,
                                                            name: element.name
                                                        });
                                                        if (element.name == 'Residential') {
                                                            this.subTotal1 += element.strength;
                                                        }
                                                        if (element.name == 'Semi-Residential') {
                                                            this.subTotal2 += element.strength;
                                                        }
                                                    }
                                                }.bind(this));
                                            }
                                            classRoomObj['rowIndex'] = index;
                                            classRoomObj["className"] = classObj.name;
                                            classRoomObj["sectionName"] = sectionObj.name;
                                            classRoomObj["strength"] = sectionObj.strength;
                                            this.totalStrength += sectionObj.strength;
                                            arr.push(classRoomObj);
                                            index++;
                                        }.bind(this));
                                    }
                                }.bind(this));
                                // const data: any[] = this.myArray.map((x, index) => {
                                //     const obj = {
                                //         'S.No.': x.rowIndex,
                                //         Classroom: x.className,
                                //         Section: x.sectionName,
                                //         General : x.GENERAL,
                                //         Residential: x.Residential,
                                //         SemiResidential: x['Semi-Residential'],
                                //         NOON: x.NOON,
                                //         DayScholars: x['Day-Scholars'],
                                //         Total: x.strength
                                //     }
                                //     return obj;
                                // });
                                this.spinner.hide();
                                this.exportService.exportAsExcelFile(arr, "Student Strength Report Data");
                            }
                        }
                    } else if (this.currentProfileType === 'College') {
                        let index = 1;
                        this.totalStrength = 0;
                        this.subTotal1 = 0;
                        this.subTotal2 = 0;
                        const arr = [];
                        const column = [];
                        column.push({
                            prop: 'rowIndex',
                            name: 'S.No.'
                        }, {
                            prop: 'className',
                            name: 'Classroom'
                        }, {
                            prop: 'sectionName',
                            name: 'Section'
                        }, {
                            prop: 'degreeName',
                            name: 'Degree'
                        }, {
                            prop: 'deptName',
                            name: 'Department'
                        });
                        for (const property in result) {
                            if (property === "degreeList" && result["degreeList"] && result["degreeList"].length > 0) {
                                const degreeList = result["degreeList"];
                                degreeList.forEach(function (degreeObj) {
                                    if (degreeObj.deptList && degreeObj.deptList.length > 0) {
                                        const deptList = degreeObj["deptList"];
                                        deptList.forEach(function (deptObj) {
                                            for (const property in deptObj) {
                                                if (property === "courseList" && deptObj["courseList"] && deptObj["courseList"].length > 0) {
                                                    const classRooms = deptObj["courseList"];
                                                    classRooms.forEach(function (classObj) {
                                                        if (classObj.classroomList && classObj.classroomList.length > 0) {
                                                            const sectionList = classObj["classroomList"];
                                                            sectionList.forEach(function (sectionObj) {
                                                                let classRoomObj = {};
                                                                if (sectionObj.boardingList && sectionObj.boardingList.length > 0) {
                                                                    const boardingType = sectionObj["boardingList"];
                                                                    boardingType && boardingType.forEach(function (element) {
                                                                        classRoomObj[element.name] = element.strength;
                                                                        if (element.name) {
                                                                            column.push({
                                                                                prop: element.name,
                                                                                name: element.name
                                                                            });
                                                                            if (element.name == 'Residential') {
                                                                                this.subTotal1 += element.strength;
                                                                            }
                                                                            if (element.name == 'Semi-Residential') {
                                                                                this.subTotal2 += element.strength;
                                                                            }
                                                                        }
                                                                    }.bind(this));
                                                                }
                                                                classRoomObj['rowIndex'] = index;
                                                                classRoomObj["degreeName"] = degreeObj.name;
                                                                classRoomObj["deptName"] = deptObj.name;
                                                                classRoomObj["className"] = classObj.name;
                                                                classRoomObj["sectionName"] = sectionObj.name;
                                                                classRoomObj["strength"] = sectionObj.strength;
                                                                this.totalStrength += sectionObj.strength;
                                                                arr.push(classRoomObj);
                                                                index++;
                                                            }.bind(this));
                                                        }
                                                    }.bind(this));
                                                }
                                            }
                                        }.bind(this));
                                    }
                                }.bind(this));
                            }
                        }
                        this.spinner.hide();
                        this.exportService.exportAsExcelFile(arr, "Student Strength Report Data");
                    }
                });
        }
    }

    onFooterPage(pageNum) {
        pageNum = pageNum['page'];
        this.currentPage = pageNum;
        this.table.offset = pageNum - 1;
        this.table.pageSize = 10;
    }
}
