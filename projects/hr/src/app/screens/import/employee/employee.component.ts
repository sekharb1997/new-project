import { Component, OnInit, ViewChild } from "@angular/core";
import { DateUtility, MessageService, LookupService, DefaultDateOption, UploadService } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { EmployeeService, CommonConstant } from '@hr-core';
import { LookupCategory, EmployeeField } from 'models';
import { ToastrService } from "ngx-toastr";
import { NgxCsvParser, NgxCSVParserError } from "ngx-csv-parser";
import Swal from "sweetalert2";
import * as moment from 'moment';
type AOA = any[][];

@Component({
    templateUrl: "./employee.component.html",
    styleUrls: ["employee.component.scss"],
})
export class EmployeeComponent implements OnInit {
    @ViewChild("fileImportInput", { static: false }) fileImportInput: any;
    csvRecords: any = [];
    csvTableHeading: any = [];
    header = false;
    recordObj: any = {};
    listPush: any = [];
    finalPush: any = [];
    importInstance: any = [];
    errorInLine: boolean = false;
    importSuccessful: boolean = false;
    step3: boolean = false;
    disableNextBtn = false;
    isUpload = true;
    currentTab = 'upload';
    prevTab = 'validate';
    uploaded = false;
    fileName = "";
    bloodGrpList: any = [];
    genderList: any = [];
    departmentList: any = [];
    designationList: any = [];
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    constructor(
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private messageService: MessageService,
        private uploadService: UploadService,
        private toastr: ToastrService,
        private ngxCsvParser: NgxCsvParser) { }

    ngOnInit() {
        this.lookupService.lookup(LookupCategory.BLOOD_GROUP).subscribe((result) => {
            this.bloodGrpList = result;
        }, (error) => { }
        );
        this.lookupService.lookup(LookupCategory.GENDER).subscribe((result) => {
            this.genderList = result;
        }, (error) => { }
        );
        this.lookupService.lookup(LookupCategory.DEPARTMENT).subscribe((result) => {
            this.departmentList = result;
        }, (error) => { }
        );
        this.lookupService.lookup(LookupCategory.EMP_DEPARTMENT).subscribe((result) => {
            this.designationList = result;
        }, (error) => { }
        );
    }

    getEmployeeImportTemplate() {
        const params = {
            module: 'General',
            fileName: 'Templates/EmployeeImportTemplate.csv',
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data && data.status !== 406) {
                window.open(data.URL, '_blank');
            } else {
                this.toastr.error('No sample file available');
            }
        }, err => {
            this.toastr.error('Error while downloading sample file');
        });
    }

    fileChangeListener($event: any): void {
        const files = $event.srcElement.files;
        this.fileName = files[0].name;
        console.time("parsing");
        this.ngxCsvParser
            .parse(files[0], { header: this.header, delimiter: "," })
            .pipe()
            .subscribe((result: []) => {
                console.timeEnd("parsing");
                this.disableNextBtn = false;
                this.importInstance = result.filter(row => Object.values(row).some(value => value !== ''));
                this.finalPush = [];
                for (let i = 0; i < this.importInstance.length; i++) {
                    //INVALID PHONE PRIMARY
                    if (i != 0) {
                        if (!this.importInstance[i][13] || String(this.importInstance[i][13]).match(/^\d{10}$/)) {
                            this.importInstance[i].invalidPhoneNumber = false;
                        } else {
                            this.importInstance[i].invalidPhoneNumber = true;
                        }
                    }

                    //MATCHING INVALID GENDER
                    if (this.genderList && this.genderList.length > 0) {
                        this.genderList.forEach((e, idx) => {
                            if (!this.importInstance[i][5]) {
                                this.importInstance[i].validGender = true;
                            }
                            if (this.importInstance[i][5] == e.value) {
                                this.importInstance[i].validGender = true;
                                // this.importInstance[i].push('valid')
                            }
                            if ((idx + 1) === this.genderList.length && (this.importInstance[i].validGender && this.importInstance[i].validGender !== true)) {
                                this.importInstance[i].invalidGender = true;
                                // this.importInstance[i].push('invalid')
                            }
                        })
                    }

                    //MATCHING INVALID BLOOD GROUP
                    if (this.bloodGrpList && this.bloodGrpList.length > 0) {
                        this.bloodGrpList.forEach((e, idx) => {
                            if (!this.importInstance[i][9]) {
                                this.importInstance[i].validBloodGrp = true;
                            }
                            if (this.importInstance[i][9] == e.value) {
                                this.importInstance[i].validBloodGrp = true;
                            }
                            if ((idx + 1) === this.bloodGrpList.length && (this.importInstance[i].validBloodGrp && this.importInstance[i].validBloodGrp !== true)) {
                                this.importInstance[i].invalidBloodGrp = true;
                            }
                        })
                    }

                    //MATCHING INVALID DEPARTMENT
                    if (this.departmentList && this.departmentList.length > 0) {
                        this.departmentList.forEach((e, idx) => {
                            if (!this.importInstance[i][3]) {
                                this.importInstance[i].validDepartment = true;
                            }
                            if (this.importInstance[i][3] == e.value) {
                                this.importInstance[i].validDepartment = true;
                            }
                            if ((idx + 1) === this.departmentList.length && (this.importInstance[i].validDepartment && this.importInstance[i].validDepartment !== true)) {
                                this.importInstance[i].invalidDepartment = true;
                            }
                        })
                    }

                    //MATCHING INVALID DESIGNATION
                    if (this.designationList && this.designationList.length > 0) {
                        this.designationList.forEach((e, idx) => {
                            if (!this.importInstance[i][4]) {
                                this.importInstance[i].validDesignation = true;
                            }
                            if (this.importInstance[i][4] == e.value) {
                                this.importInstance[i].validDesignation = true;
                            }
                            if ((idx + 1) === this.designationList.length && (this.importInstance[i].validDesignation && this.importInstance[i].validDesignation !== true)) {
                                this.importInstance[i].invalidDesignation = true;
                            }
                        })
                    }

                }
                this.uploaded = true;
                this.csvRecords = result;
                this.csvTableHeading = this.importInstance[0];
                this.importInstance.splice(0, 1);

                this.importInstance.forEach((e, idx) => {
                    const listPush = [];
                    if (idx <= this.importInstance.length - 1) {
                        for (let j = 0; j < this.csvTableHeading.length; j++) {
                            const recordObj = {
                                key: this.csvTableHeading[j],
                                value: e[j]
                            };
                            listPush.push(recordObj);
                        }
                    }
                    this.finalPush.push(listPush);
                    console.log(this.finalPush)
                });
            },
                (error: NgxCSVParserError) => {
                    this.toastr.error(error.message);
                    this.disableNextBtn = true;
                }
            );
    }

    mapData(i: string | number, key: string | number, value: any) {
        this.finalPush[i].find(x => x.key === key).value = value;
    }

    onStep2Prev() {
        this.currentTab = 'upload';
        this.prevTab = 'validate';
    }

    //ON NEXT BUTTON CLICK OF FIRST WIZARD FORM DISPLAYING ERROR DROPDOWNS
    onStep1Next() {
        if (this.finalPush === null || this.finalPush === undefined || this.finalPush.length === 0) {
            this.toastr.error('Invalid CSV file. Please check and upload again');
            return false;
        }
        else {
            this.currentTab = 'validate';
            this.prevTab = 'upload';
        }
    }

    trackByFn(index, item) {
        return index;
    }

    //ON DROPDOWN VALUE CHANGE
    onSelectDropdown(data: {
        key: string | number; value: any;
    }, index: string | number, event: {
        currentTarget: {
            value: any;
        };
    }) {
        switch (data.key) {
            case 'GENDER':
                this.importInstance[index].invalidGender = false;
                this.mapData(index, data.key, event.currentTarget.value);
                break;
            case 'BLOOD_GROUP':
                this.importInstance[index].invalidBloodGrp = false;
                this.mapData(index, data.key, event.currentTarget.value);
                break;
            case 'DEPARTMENT':
                this.importInstance[index].invalidDepartment = false;
                this.mapData(index, data.key, event.currentTarget.value);
                break;
            case 'DESIGNATION':
                this.importInstance[index].invalidDesignation = false;
                this.mapData(index, data.key, event.currentTarget.value);
                break;
            default:
                break;
        }
    }

    validateInput = (data, index) => {
        const keys = ['PHONE_NUMBER'];
        if (keys.includes(data.key)) {
            const condition = String(data.value).match(/^\d{10}$/);
            switch (data.key) {
                case 'PHONE_NUMBER':
                    // validate if data.value is a number. field is optional
                    if (data.value) { /* has value */
                        if (condition) { /* needs to be a number */
                            this.importInstance[index].invalidPhoneNumber = false;
                        } else {
                            this.importInstance[index].invalidPhoneNumber = true;
                        }
                    } else {
                        this.importInstance[index].invalidPhoneNumber = false;
                    }
                    break;
                default:
                    break;
            }
        }
    }

    //SENDING POST REQUEST FOR CSV FILE DATA
    submitFileData = () => {
        for (let i = 0; i < this.importInstance.length; i++) {
            if (this.importInstance[i].invalidGender === true) {
                this.toastr.error('invalid gender exist in line ' + (i + 1));
                return;
            }
            if (this.importInstance[i].invalidBloodGrp === true) {
                this.toastr.error('invalid blood group exist in line ' + (i + 1));
                return;
            }
            if (this.importInstance[i].invalidDepartment === true) {
                this.toastr.error('invalid department exist in line ' + (i + 1));
                return;
            }
            if (this.importInstance[i].invalidDesignation === true) {
                this.toastr.error('invalid designation exist in line ' + (i + 1));
                return;
            }
            if (this.importInstance[i].invalidPhoneNumber == true) {
                this.toastr.error('invalid phone number in line ' + (i + 1));
                return;
            }
        }
        var postData = [];
        for (let i = 0; i < this.finalPush.length; i++) {
            let obj = {
                "employeeId": this.finalPush[i][0].value,
                "firstName": this.finalPush[i][1].value,
                "lastName": this.finalPush[i][2].value,
                "department" : this.finalPush[i][3].value,
                "designation": this.finalPush[i][4].value,
                "gender" : this.finalPush[i][5].value,
                "aadharNbr" : this.finalPush[i][6].value,
                "dateOfBirth": this.finalPush[i][7].value ? moment(this.finalPush[i][7].value, 'DD-MM-YYYY').format('YYYY-MM-DD') : null,
                "dateOfJoining": this.finalPush[i][8].value ? moment(this.finalPush[i][8].value, 'DD-MM-YYYY').format('YYYY-MM-DD') : null,
                "bloodGroup": this.finalPush[i][9].value,
                "caste": this.finalPush[i][10].value,
                "qualification": this.finalPush[i][11].value,
                "experienceSummary": this.finalPush[i][12].value,
                "phonePrimary": this.finalPush[i][13].value,
                "emailId": this.finalPush[i][14].value,
                "addressLine1": this.finalPush[i][15].value,
                "addressLine2": this.finalPush[i][16].value,
                "city": this.finalPush[i][17].value,
                "district": this.finalPush[i][18].value,
                "state": this.finalPush[i][19].value,
                "postalcode": this.finalPush[i][20].value,
                "country": this.finalPush[i][21].value
            }
            postData.push(obj);
        }
        this.spinner.show();
        this.employeeService.importEmployeeData(postData).subscribe((result) => {
            this.importSuccessful = true;
            this.step3 = true;
            this.currentTab = '';
            this.prevTab = '';
            this.spinner.hide();
            Swal.fire({
                title: 'Success',
                text: 'All records have been imported successfully',
                icon: 'success',
                showCancelButton: true,
                confirmButtonText: 'Import More Employees',
                confirmButtonColor: '#5B50FF',
                cancelButtonColor: '#EE5A5A',
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.reload();
                }
            });
        }, (error) => {
            this.spinner.hide();
            this.step3 = true;
            this.importSuccessful = false;
            this.toastr.error('Employee records are not uploaded');
        });
    }
}
