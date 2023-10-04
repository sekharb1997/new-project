import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ReportCardSetupService } from '../../../core/service/report-card-setup.service';
import { AddEditReportCardSetupComponent } from '../add-edit/add-edit.component';
import { ActivatedRoute } from '@angular/router';
import { RoleService } from "projects/common/src/lib";
import { DocumentTemplateSetup } from "models";
import { APIConstant } from "../../../core/constant";
import { ChangeTemplateComponent } from "../change-template/change-template.component";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class ReportCardSetupComponent implements OnInit {
    resultData: any[] = [];
    classroomIdList: number;
    reportCardSetupModalRef: BsModalRef;
    previewModalRef: BsModalRef;

    constructor(private reportCardSetupService: ReportCardSetupService,
        private activedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private roleService: RoleService) { }

    ngOnInit() {
        //this.getAllEmployeeData();
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.get();
        })
    }

    changeTemplate(rowIndex?: number, row?: any) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const feeData = this.resultData[rowIndex];
            initialState = {
                financeData: { ...feeData },
                reportCardTemplateUrl: `${APIConstant.reportCardTemplate}`,
                chooseTemplateUrl: `${APIConstant.reportCardSetup}`,
                examType: row.examType,
            };
        }

        this.previewModalRef = this.modalService.show(ChangeTemplateComponent, { initialState, class: "modal-lg" });
        this.previewModalRef.content.onClose.subscribe((result) => {
            this.get();
        });
    }


    private setData(params) {
        this.classroomIdList = params.classroomId;
    }

    classroomChanged(item: number) {
        this.classroomIdList = item;
    }

    get() {
        const data = {
            classroomId: this.classroomIdList
        };
        this.spinner.show();
        this.reportCardSetupService.get(data).subscribe(
            (res) => {
                this.spinner.hide();
                this.resultData = res;
            }, err => {
                this.spinner.hide();
                if (err.status == 406) {
                    this.resultData = [];
                }
            }
        );
    }

    addEditReportCardSetup(rowIndex) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const resultData = this.resultData[rowIndex];
            resultData['classroomId'] = this.classroomIdList;
            initialState = {
                reportCardSetupData: { ...resultData },
            };
        } else {
            const resultData = { classroomId: this.classroomIdList };
            initialState = {
                reportCardSetupData: { ...resultData },
            };
        }

        this.reportCardSetupModalRef = this.modalService.show(AddEditReportCardSetupComponent, { initialState, class: "modal-lg" });
        this.reportCardSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
