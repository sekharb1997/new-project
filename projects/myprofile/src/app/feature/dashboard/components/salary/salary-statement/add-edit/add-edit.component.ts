import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FinanceService, SalaryComponentService } from '@finance-core';
import { SalaryComponent, SalaryStatementData } from 'models';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { SalaryStatementService } from 'projects/finance/src/app/core/service/salary-statement.service';
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { SalaryStatementMyProfileService } from 'projects/finance/src/app/core/service/salary-myprofile-statement.service';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditSalaryStatementComponent implements OnInit {
    salaryStatementForm: FormGroup;
    isFormSubmitted: boolean;
    salaryStatementData: SalaryStatementData;
    dataIndex: any;
    onClose: Subject<boolean> = new Subject();
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    isEdit: boolean;
    minDate: Date;
    error: string;
    componentData: SalaryComponent[];

    constructor(private salaryStatementService: SalaryStatementMyProfileService, private salaryComponentService: SalaryComponentService,
        private formBuilder: FormBuilder, private bsModalRef: BsModalRef, private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.getSalaryComponent();
        this.isEdit = this.dataIndex != -1 ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.setEmployeeProfile();
            this.salaryStatementForm.get('payrollMonth').setValue( DateUtility.stringToDate(this.salaryStatementData?.payrollMonth));
        }
        this.minDate = new Date();
    }

    getSalaryComponent() {
        let searchParams = {};
        this.salaryComponentService.get(searchParams).subscribe((result) => {
            this.componentData = result;
        });
    }

    private createForm() {
        this.salaryStatementForm = this.formBuilder.group({
            payrollMonth: [new Date(), [Validators.required]],
            componentList: this.formBuilder.array([
                this.formBuilder.group({
                    component: this.formBuilder.group({
                        componentId: new FormControl(null, [Validators.required]),
                    }),
                    amount: ["", [Validators.required]],
                }),
            ]),
            employeeProfile: this.formBuilder.group({
                employeeProfileId: [null, [Validators.required]]
            })
        });
    }

    private setFormData() {
        const salaryStatementData: any = { ...this.salaryStatementData };
        console.log(this.dataIndex)
        if (salaryStatementData.payrollMonth) {
            salaryStatementData.payrollMonth = DateUtility.stringToDate(salaryStatementData.payrollMonth);
        }
        this.salaryStatementForm.get('payrollMonth').setValue(salaryStatementData?.payrollMonth);
        if (salaryStatementData.employeeProfileId) {
            salaryStatementData.employeeProfile = {
                employeeProfileId: salaryStatementData.employeeProfileId
            }
            this.salaryStatementForm.get('employeeProfile').setValue(salaryStatementData.employeeProfile);
        }
        if (salaryStatementData?.componentList && salaryStatementData?.componentList.length > 0) {
            const arr = [];
            let i = 0;
            salaryStatementData?.componentList.forEach(item => {
                if (item.component && i == this.dataIndex) {
                    const components = {
                        'componentId': item.component?.componentId,
                    };
                    arr.push({ component: components, amount: item.amount });
                }
                i++;
            });
            this.salaryStatementForm.get('componentList').patchValue(arr);
        }
        // this.salaryStatementForm.patchValue(salaryStatementData);
    }

    setEmployeeProfile() {
        const salarySetupData: any = { ...this.salaryStatementData };
        if (salarySetupData.employeeProfileId) {
            salarySetupData.employeeProfile = {
                employeeProfileId: salarySetupData.employeeProfileId
            }
        }
        this.salaryStatementForm.patchValue(salarySetupData);
    }

    get componentList() {
        return this.salaryStatementForm.get("componentList") as FormArray;
    }

    addComponentSetup() {
        this.componentList.push(
            this.formBuilder.group({
                component: this.formBuilder.group({
                    componentId: [null, [Validators.required]],
                }),
                amount: ["", [Validators.required]],
            }),
        );
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.salaryStatementForm.invalid) {
            return;
        }
        const formValue = this.salaryStatementForm.value;
        const salaryStatementData: SalaryStatementData = Object.assign(formValue, {
            payrollMonth: moment(formValue.payrollMonth).format('YYYY-MM')
        });
        const salaryStatementCall = this.isEdit
            ? this.salaryStatementService.update(null, salaryStatementData)
            : this.salaryStatementService.add(salaryStatementData);
        salaryStatementCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    if (error['error']) {
                        this.toastr.error(error['error'].message, 'Error')
                    }
                    this.error = error['error'] ? error['error'].message : '';
                } else if (error.status === 406) {
                    if (error['error']) {
                        this.toastr.error(error['error'].message, 'Error')
                    }
                    this.error = error['error'] ? error['error'].message : '';
                }
            }
        );
    }
}
