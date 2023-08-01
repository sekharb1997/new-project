import { ChangeDetectorRef, Component } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService } from "projects/common/src/lib";
import { AdmissionService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
@Component({
    templateUrl: "./enquiry-form-setting.component.html",
    styleUrls: ["enquiry-form-setting.component.scss"],
})
export class EnquiryFormSettingComponent {
    enquiryFormData: any = [];
    personalData: any = [];
    admissionData: any = [];
    otherData: any = [];
    primaryData: any = [];
    secondaryData: any = [];
    isAddAdmission = true;
    isAddPersonal = true;
    isAddOther = true;
    isAddPrimary = true;
    isAddSecondary = true;
    isUpdatePersonalOrder = true;
    isUpdateAdmissionOrder = true;
    isUpdateOtherOrder = true;
    isUpdatePrimaryOrder = true;
    isUpdateSecondaryOrder = true;
    constructor(
        private spinner: NgxSpinnerService,
        private admissionService: AdmissionService,
        private roleService: RoleService,
        private toastr: ToastrService,
        private cd: ChangeDetectorRef
    ) {
    }

    ngOnInit() {
        this.get();
    }

    private get() {
        this.enquiryFormData = [];
        this.personalData = [];
        this.admissionData = [];
        this.otherData = [];
        this.primaryData = [];
        this.secondaryData = [];
        this.spinner.show();
        this.admissionService.getEnquiryFormSettings().subscribe((result) => {
            this.spinner.hide();
            if (result) {
                this.enquiryFormData = result;
                if (this.enquiryFormData && this.enquiryFormData.length > 0) {
                    this.enquiryFormData.forEach(item => {
                        if (item.attributeName === 'customizedField1'
                            || item.attributeName === 'customizedField2'
                            || item.attributeName === 'customizedField3'
                            || item.attributeName === 'customizedField4'
                            || item.attributeName === 'customizedField5') {
                            item.isRequired = item.isRequired === 'Y' ? true : false;
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.personalData.push(item);
                        }
                        if (item.attributeName === 'customizedField6'
                            || item.attributeName === 'customizedField7'
                            || item.attributeName === 'customizedField8'
                            || item.attributeName === 'customizedField9'
                            || item.attributeName === 'customizedField10') {
                            item.isRequired = item.isRequired === 'Y' ? true : false;
                            var numb = item.attributeName.match(/\d/g);
                            if (numb && numb.length == 2) {
                                item['rowIndex'] = parseInt(numb[0] + numb[1]);
                            } else {
                                item['rowIndex'] = parseInt(numb[0]);
                            }
                            this.admissionData.push(item);
                        }
                        if (item.attributeName === 'customizedField11'
                            || item.attributeName === 'customizedField12'
                            || item.attributeName === 'customizedField13'
                            || item.attributeName === 'customizedField14'
                            || item.attributeName === 'customizedField15') {
                            item.isRequired = item.isRequired === 'Y' ? true : false;
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0] + numb[1]);
                            this.otherData.push(item);
                        }
                        if (item.attributeName === 'customizedField16'
                            || item.attributeName === 'customizedField17'
                            || item.attributeName === 'customizedField18'
                            || item.attributeName === 'customizedField19'
                            || item.attributeName === 'customizedField20') {
                            item.isRequired = item.isRequired === 'Y' ? true : false;
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0] + numb[1]);
                            this.primaryData.push(item);
                        }
                        if (item.attributeName === 'customizedField21'
                            || item.attributeName === 'customizedField22'
                            || item.attributeName === 'customizedField23'
                            || item.attributeName === 'customizedField24'
                            || item.attributeName === 'customizedField25') {
                            item.isRequired = item.isRequired === 'Y' ? true : false;
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0] + numb[1]);
                            this.secondaryData.push(item);
                        }
                    });
                    this.personalData = this.personalData.sort((a, b) => a.displayOrder - b.displayOrder);
                    this.admissionData = this.admissionData.sort((a, b) => a.displayOrder - b.displayOrder);
                    this.otherData = this.otherData.sort((a, b) => a.displayOrder - b.displayOrder);
                    this.primaryData = this.primaryData.sort((a, b) => a.displayOrder - b.displayOrder);
                    this.secondaryData = this.secondaryData.sort((a, b) => a.displayOrder - b.displayOrder);
                }
            }
        }, (error) => {
            console.log(error);
            this.spinner.hide();
        });
    }

    addNewRow(type) {
        if (type === 'personal') {
            this.isAddPersonal = true;
            if (this.personalData && this.personalData.length > 0) {
                var arr = [], result = [];
                var order = 5;
                this.personalData.forEach(ele => {
                    arr.push(ele.displayOrder);
                });

                for (var i = 1; i <= order; i++) {
                    if (arr.indexOf(i) == -1) {
                        result.push(i);
                    }
                }
                var count = 5;
                var found = false;

                for (var j = 1; j < count + 1; j++) {
                    found = false;
                    for (var i = 0; i <= this.personalData.length; i++) {
                        if (this.personalData[i]?.rowIndex == j) {
                            found = true;
                            break;
                        }
                    }
                    if (this.personalData.length < 5 && !found) {
                        this.personalData.push({
                            attributeName: "customizedField" + j,
                            labelName: "",
                            isRequired: false,
                            displayOrder: result[0]
                        });
                        break;
                    } else if (this.personalData.length >= 5) {
                        this.isAddPersonal = false;
                    }
                }
            } else {
                this.personalData.push({
                    attributeName: "customizedField1",
                    labelName: "",
                    isRequired: false,
                    displayOrder: 1
                });
            }
        } else if (type === 'admission') {
            this.isAddAdmission = true;
            if (this.admissionData && this.admissionData.length > 0) {
                var arr = [], result = [];
                var order = 5;
                this.admissionData.forEach(ele => {
                    arr.push(ele.displayOrder);
                });

                for (var i = 1; i <= order; i++) {
                    if (arr.indexOf(i) == -1) {
                        result.push(i);
                    }
                }

                var count = 10;
                var found = false;

                for (var j = 6; j < count + 1; j++) {
                    found = false;
                    for (var i = 0; i <= this.admissionData.length; i++) {
                        if (this.admissionData[i]?.rowIndex == j) {
                            found = true;
                            break;
                        }
                    }
                    if (this.admissionData.length < 5 && !found) {
                        this.admissionData.push({
                            attributeName: "customizedField" + j,
                            labelName: "",
                            isRequired: false,
                            displayOrder: result[0]
                        });
                        break;
                    } else if (this.admissionData.length >= 5) {
                        this.isAddAdmission = false;
                    }
                }
            } else {
                this.admissionData.push({
                    attributeName: "customizedField6",
                    labelName: "",
                    isRequired: false,
                    displayOrder: 1
                });
            }
        } else if (type === 'other') {
            this.isAddOther = true;
            if (this.otherData && this.otherData.length > 0) {
                var arr = [], result = [];
                var order = 5;
                this.otherData.forEach(ele => {
                    arr.push(ele.displayOrder);
                });

                for (var i = 1; i <= order; i++) {
                    if (arr.indexOf(i) == -1) {
                        result.push(i);
                    }
                }
                var count = 15;
                var found = false;

                for (var j = 11; j < count + 1; j++) {
                    found = false;
                    for (var i = 0; i <= this.otherData.length; i++) {
                        if (this.otherData[i]?.rowIndex == j) {
                            found = true;
                            break;
                        }
                    }
                    if (this.otherData.length < 5 && !found) {
                        this.otherData.push({
                            attributeName: "customizedField" + j,
                            labelName: "",
                            isRequired: false,
                            displayOrder: result[0]
                        });
                        break;
                    } else if (this.otherData.length >= 5) {
                        this.isAddOther = false;
                    }
                }
            } else {
                this.otherData.push({
                    attributeName: "customizedField11",
                    labelName: "",
                    isRequired: false,
                    displayOrder: 1
                });
            }
        } if (type === 'primary') {
            this.isAddPrimary = true;
            if (this.primaryData && this.primaryData.length > 0) {
                var arr = [], result = [];
                var order = 5;
                this.primaryData.forEach(ele => {
                    arr.push(ele.displayOrder);
                });

                for (var i = 1; i <= order; i++) {
                    if (arr.indexOf(i) == -1) {
                        result.push(i);
                    }
                }
                var count = 20;
                var found = false;

                for (var j = 16; j < count + 1; j++) {
                    found = false;
                    for (var i = 0; i <= this.primaryData.length; i++) {
                        if (this.primaryData[i]?.rowIndex == j) {
                            found = true;
                            break;
                        }
                    }
                    if (this.primaryData.length < 5 && !found) {
                        this.primaryData.push({
                            attributeName: "customizedField" + j,
                            labelName: "",
                            isRequired: false,
                            displayOrder: result[0]
                        });
                        break;
                    } else if (this.primaryData.length >= 5) {
                        this.isAddPrimary = false;
                    }
                }
            } else {
                this.primaryData.push({
                    attributeName: "customizedField16",
                    labelName: "",
                    isRequired: false,
                    displayOrder: 1
                });
            }
        } if (type === 'secondary') {
            this.isAddSecondary = true;
            if (this.secondaryData && this.secondaryData.length > 0) {
                var arr = [], result = [];
                var order = 5;
                this.secondaryData.forEach(ele => {
                    arr.push(ele.displayOrder);
                });

                for (var i = 1; i <= order; i++) {
                    if (arr.indexOf(i) == -1) {
                        result.push(i);
                    }
                }
                var count = 25;
                var found = false;

                for (var j = 21; j < count + 1; j++) {
                    found = false;
                    for (var i = 0; i <= this.secondaryData.length; i++) {
                        if (this.secondaryData[i]?.rowIndex == j) {
                            found = true;
                            break;
                        }
                    }
                    if (this.secondaryData.length < 5 && !found) {
                        this.secondaryData.push({
                            attributeName: "customizedField" + j,
                            labelName: "",
                            isRequired: false,
                            displayOrder: result[0]
                        });
                        break;
                    } else if (this.secondaryData.length >= 5) {
                        this.isAddSecondary = false;
                    }
                }
            } else {
                this.secondaryData.push({
                    attributeName: "customizedField21",
                    labelName: "",
                    isRequired: false,
                    displayOrder: 1
                });
            }
        }
    }

    personalDataDrop(event: CdkDragDrop<string[]>) {
        this.isUpdatePersonalOrder = false;
        moveItemInArray(this.personalData, event.previousIndex, event.currentIndex);
    }

    admissionDataDrop(event: CdkDragDrop<string[]>) {
        this.isUpdateAdmissionOrder = false;
        moveItemInArray(this.admissionData, event.previousIndex, event.currentIndex);
    }

    otherDataDrop(event: CdkDragDrop<string[]>) {
        this.isUpdateOtherOrder = false;
        moveItemInArray(this.otherData, event.previousIndex, event.currentIndex);
    }

    primaryDataDrop(event: CdkDragDrop<string[]>) {
        this.isUpdatePrimaryOrder = false;
        moveItemInArray(this.primaryData, event.previousIndex, event.currentIndex);
    }

    secondaryDataDrop(event: CdkDragDrop<string[]>) {
        this.isUpdateSecondaryOrder = false;
        moveItemInArray(this.secondaryData, event.previousIndex, event.currentIndex);
    }

    updateList(list) {
        if (list && list.length > 0) {
            for (let i = 0; i < list.length; i++) {
                list[i].isRequired = list[i].isRequired == true ? 'Y' : 'N';
                list[i].displayOrder = i + 1;
            };
        }
        this.spinner.show();
        this.admissionService.updateList(list).subscribe(res => {
            this.get();
            this.isUpdateAdmissionOrder = true;
            this.isUpdatePersonalOrder = true;
            this.isUpdateOtherOrder = true;
            this.isUpdatePrimaryOrder = true;
            this.isUpdateSecondaryOrder = true;
            this.spinner.hide();
            this.toastr.success('List Order updated successfully');
        }, err => {
            this.spinner.hide();
            this.toastr.error('Error while updating order');
        });
    }

    onNameChange(item) {
        if (item.labelName === null || item.labelName === '') {
            item.error = true;
        } else {
            item.error = false;
        }
    }

    saveSetting(index, item) {
        if (item.labelName === null || item.labelName === '') {
            item.error = true;
            return;
        } else {
            item.error = false;
        }
        item.isRequired = item.isRequired == true ? 'Y' : 'N';
        if (item?.id) {
            this.spinner.show();
            this.admissionService.updateEnquiryFormSetting(item).subscribe(res => {
                this.spinner.hide();
                this.toastr.success('Setting updated successfully', 'Success');
                this.get();
            }, err => {
                this.spinner.hide();
            });
        } else {
            this.spinner.show();
            this.admissionService.addEnquiryFormSetting(item).subscribe(res => {
                this.spinner.hide();
                this.toastr.success('Setting added successfully', 'Success');
                this.get();
            }, err => {
                this.spinner.hide();
            });
        }
    }

    removeSetting(type, index, item) {
        if (item?.id) {
            this.admissionService.deleteEnquiryFormSetting(item.id).subscribe(res => {
                this.toastr.success('Data deleted successfully', 'Success');
                this.get();
                if (type === 'personal') {
                    this.isAddPersonal = true;
                    this.cd.detectChanges();
                } else if (type === 'admission') {
                    this.isAddAdmission = true;
                    this.cd.detectChanges();
                } else if (type === 'other') {
                    this.isAddOther = true;
                    this.cd.detectChanges();
                } else if (type === 'primary') {
                    this.isAddPrimary = true;
                    this.cd.detectChanges();
                } else if (type === 'secondary') {
                    this.isAddSecondary = true;
                    this.cd.detectChanges();
                }
            });
        } else {
            if (type === 'personal') {
                this.personalData.splice(index, 1);
                this.isAddPersonal = true;
                this.cd.detectChanges();
            } else if (type === 'admission') {
                this.admissionData.splice(index, 1);
                this.isAddAdmission = true;
                this.cd.detectChanges();
            } else if (type === 'other') {
                this.otherData.splice(index, 1);
                this.isAddOther = true;
                this.cd.detectChanges();
            } else if (type === 'primary') {
                this.primaryData.splice(index, 1);
                this.isAddPrimary = true;
                this.cd.detectChanges();
            } else if (type === 'secondary') {
                this.secondaryData.splice(index, 1);
                this.isAddSecondary = true;
                this.cd.detectChanges();
            }
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
