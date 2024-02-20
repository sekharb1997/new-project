import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { SalaryStatementService } from 'projects/finance/src/app/core/service/salary-statement.service';
import Swal from 'sweetalert2';
import { AddEditSalaryStatementComponent } from '../add-edit/add-edit.component';
import { SalaryStatementMyProfileService } from 'projects/finance/src/app/core/service/salary-myprofile-statement.service';

@Component({
    selector: 'salary-statement',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class SalaryStatementComponent implements OnInit {
    salaryStatementForm: FormGroup;
    employeeProfileId: number;
    minMode: BsDatepickerViewMode = 'month';
    salaryStatementData: any = [];
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    salaryStatementModalRef: BsModalRef;

    constructor(
        private salaryStatementService: SalaryStatementMyProfileService,
        private activatedRoute: ActivatedRoute,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private roleService: RoleService,
        private upload: UploadService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.employeeProfileId = this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId;
        this.get();
    }

    private createForm() {
        this.salaryStatementForm = this.formBuilder.group({
            fromMonth: ['', [Validators.required]],
            toMonth: ['', [Validators.required]]
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.get();
    }

    get() {
        this.salaryStatementData = [];
        let searchParams = {
            employeeProfileId: this.employeeProfileId,
            fromMonth: this.salaryStatementForm.value['fromMonth'] ? moment(this.salaryStatementForm.value['fromMonth']).format('YYYY-MM') : moment(new Date()).subtract(3, 'months').format('YYYY-MM'),
            toMonth: this.salaryStatementForm.value['toMonth'] ? moment(this.salaryStatementForm.value['toMonth']).format('YYYY-MM') : moment(new Date()).format('YYYY-MM')
        };
        this.spinner.show();
        this.salaryStatementService.get(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.salaryStatementData = res;
        }, () => {
            this.spinner.hide();
        });
    }

    filterSalaryStatement() {
        if (this.salaryStatementForm.value['fromMonth'] == null) {
            this.toastr.error('Please select from month');
            return;
        }
        if (this.salaryStatementForm.value['toMonth'] == null) {
            this.toastr.error('Please select from month');
            return;
        }
        if (this.salaryStatementForm.value['fromMonth'] > this.salaryStatementForm.value['toMonth']) {
            this.toastr.error('Please select from month less than to month');
            return;
        }
        let searchParams = {
            employeeProfileId: this.employeeProfileId,
            fromMonth: moment(this.salaryStatementForm.value['fromMonth']).format('YYYY-MM'),
            toMonth: moment(this.salaryStatementForm.value['toMonth']).format('YYYY-MM')
        };

        this.spinner.show();
        this.salaryStatementService.get(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.salaryStatementData = res;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.salaryStatementData = [];
            }
        });
    }

    deleteSalaryStatement(rowIndex: number, i: number, group: any) {
        const params = {
            employeeProfileId: this.employeeProfileId,
            payrollMonth: moment(this.salaryStatementData[i]?.payrollMonth).format('YYYY-MM'),
            componentId: this.salaryStatementData[i].componentList[rowIndex].component.componentId
        }
        this.salaryStatementService.removeByParams(params).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            group.componentList.splice(rowIndex, 1);
            group.componentList = [...group.componentList];
        });
    }

    addEditSalaryStatement(rowIndex?: number, i?: number, group?: any) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const salaryData = this.salaryStatementData[i];
            salaryData['employeeProfileId'] = this.employeeProfileId;
            salaryData['payrollMonth'] = group.payrollMonth;
            initialState = {
                salaryStatementData: { ...salaryData },
                dataIndex: rowIndex
            };
        } else {
            const salaryData = { employeeProfileId: this.employeeProfileId, payrollMonth: group.payrollMonth };
            initialState = {
                salaryStatementData: { ...salaryData },
                dataIndex: -1
            };
        }

        this.salaryStatementModalRef = this.modalService.show(AddEditSalaryStatementComponent, { initialState, class: "modal-lg" });
        this.salaryStatementModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    generatePayslip = (payslipData: {
        payrollMonth: string;
        reGenerateFlag: boolean;
    }) => {
        this.spinner.show();
        const data = {
            ...payslipData,
            employeeProfileId: this.employeeProfileId
        };
        this.salaryStatementService.getPaySlip(data).subscribe((result) => {
            this.spinner.hide();
            if (result?.URL) {
                window.open(result.URL);
            }
        }, err => {
            this.toastr.error(err.error.message);
            this.spinner.hide();
        });
    }

    getPaySlip(payrollMonth: any) {
        const data = {
            module: 'PaySlips',
            fileName: `${payrollMonth}/${this.employeeProfileId}`
        };
        const payslipData = {
            payrollMonth,
            reGenerateFlag: true
        };
        this.spinner.show();
        this.upload.getDocument(data).subscribe((res) => {
            this.spinner.hide();
            if (!res.URL) {
                this.generatePayslip(payslipData);
            } else {
                Swal.fire({
                    title: 'Please read before you proceed',
                    icon: 'warning',
                    html: `
                    <span style="font-size: medium;">
                    Payslip has already been generated.
                    </span> <br>
                    <span style="font-size: medium;">
                    Would you like to download now or regenerate new one
                    </span>
                    `,
                    showCloseButton: true,
                    showCancelButton: true,
                    focusConfirm: false,
                    confirmButtonText: '<i class="fa fa-download" aria-hidden="true"></i>  Download',
                    cancelButtonText: '<i class="fa fa-refresh" aria-hidden="true"></i> Regenerate',
                    confirmButtonColor: '#3085d6',
                    cancelButtonColor: '#3085d6',
                }).then((result) => {
                    if (result.isConfirmed) {
                        window.open(res.URL, '_blank');
                    } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
                        this.generatePayslip(payslipData);
                    }
                });
            }
        }, (err) => {
            this.spinner.hide();
            this.generatePayslip(payslipData);
        });
    }

    securityRights(group: string) {
        return true;
        //return this.roleService.securityRights(group);
    }
}
