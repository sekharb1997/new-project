import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SalarySetupService } from '@finance-core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import { AddEditSalarySetupComponent } from '../add-edit/add-edit.component';
import { SalarySetupMyProfileService } from 'projects/finance/src/app/core/service/salary-myprofile-setup.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'salary-setup',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class SalarySetupListComponent implements OnInit {
    employeeProfileId: number;
    employeeName: string;
    salarySetupData: any = [];
    isActive: boolean = false;
    salarySetupModalRef: BsModalRef;

    constructor(private salarySetupService: SalarySetupMyProfileService, private activatedRoute: ActivatedRoute,
        private modalService: BsModalService, private spinner: NgxSpinnerService, private roleService: RoleService,
        private toastr: ToastrService) {

    }

    ngOnInit() {
        this.employeeProfileId = this.activatedRoute.snapshot.parent.data.employeeData?.employeeProfileId;
        this.employeeName = this.activatedRoute.snapshot.parent.data.employeeData?.firstName + ' ' + this.activatedRoute.snapshot.parent.data.employeeData?.lastName;
        this.get();
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.get();
    }

    get() {
        this.salarySetupData = [];
        let searchParams = {
            employeeProfileId: this.employeeProfileId,
            showExpired: this.isActive == true ? true : false
        };
        this.spinner.show();
        this.salarySetupService.get(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.salarySetupData = res;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.salarySetupData = [];
            }
        });
    }

    deleteSalarySetup(rowIndex: number, salarySetupId: number) {
        this.salarySetupService.removeByParams({ salarySetupId: salarySetupId }).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.salarySetupData.splice(rowIndex, 1);
        });
    }

    addEditSalarySetup(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const salaryData = this.salarySetupData[rowIndex];
            salaryData['employeeName'] = this.employeeName;
            initialState = {
                salarySetupData: { ...salaryData },
            };
        } else {
            const salaryData = { employeeProfileId: this.employeeProfileId, employeeName: this.employeeName };
            initialState = {
                salarySetupData: { ...salaryData },
            };
        }

        this.salarySetupModalRef = this.modalService.show(AddEditSalarySetupComponent, { initialState, class: "modal-lg" });
        this.salarySetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return true;
        //return this.roleService.securityRights(group);
    }
}
