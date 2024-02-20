import { Component, OnInit, ViewChild } from "@angular/core";
import { FormGroup, FormBuilder } from "@angular/forms";
import { CommonConstant, LeaveRequestStatus, LeaveTypes } from "projects/common/src/public-api";
import { LeaveRequest } from "models";
import { LeaveService } from "@hr-core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { AddEditLeaveRequestPopupComponent } from '@hr-shared';
import * as moment from 'moment';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./request-list.component.html",
    styleUrls: ["request-list.component.scss"],
})
export class LeaveRequestListComponent implements OnInit {
    leaveRequestData: LeaveRequest[] = [];
    leaveRequestInlineData: LeaveRequest;
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    frmSearch: FormGroup;
    editing = {};
    statusData: string[] = LeaveRequestStatus;
    leaveTypeData: string[] = LeaveTypes;
    leaveModalRef: BsModalRef;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private formBuilder: FormBuilder,
        private leaveService: LeaveService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    private createForm() {
        this.frmSearch = this.formBuilder.group({
            requestStatus: ["Pending"],
            startDate: [moment(new Date()).format('DD-MMM-YYYY')],
            endDate: [moment(new Date()).add(14, 'days').format('DD-MMM-YYYY')]
        });
    }

    ngOnInit() {
        this.getLeaveRequestData();
    }

    selectedPageChange = (): void => {
        this.leaveRequestData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getLeaveRequestData();
    }

    getLeaveRequestData() {
        this.loading = true;
        const formValue = this.frmSearch.value;
        formValue['startDate'] = formValue['startDate'] ? moment(formValue['startDate']).format('YYYY-MM-DD') : null;
        formValue['endDate'] = formValue['endDate'] ? moment(formValue['endDate']).format('YYYY-MM-DD') : null;
        delete formValue.size;
        const searchParams = Object.assign(this.search, formValue);
        this.leaveService.getAllRequests(searchParams).subscribe(
            (result) => {
                this.total = result.totalElements;
                this.leaveRequestData = result.content;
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
                this.loading = false;
            },
            () => {
                this.loading = false;
            }
        );
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getLeaveRequestData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    inlineEditChange(isInlineEdit: boolean, rowIndex: number) {
        this.editing[rowIndex] = isInlineEdit;
        if (isInlineEdit) {
            const leaveData = this.leaveRequestData[rowIndex];
            this.leaveRequestInlineData = Object.assign({}, leaveData);
        } else {
            this.leaveRequestData[rowIndex] = Object.assign({}, this.leaveRequestInlineData);
        }
    }

    addEditLeaveRequest(rowIndex?: number) {
        const leaveData = this.leaveRequestData[rowIndex];
        const initialState = {
            leaveRequestData: { ...leaveData },
            isDisableEmployee: false
        };
        this.leaveModalRef = this.modalService.show(AddEditLeaveRequestPopupComponent, { initialState });
        this.leaveModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getLeaveRequestData();
            }
        });
    }

    updateLeaveRequest(rowIndex: number) {
        this.loading = true;
        this.editing[rowIndex] = false;
        const leaveData = this.leaveRequestData[rowIndex];
        this.leaveService.updateLeaveRequest(leaveData.leaveRequestId, leaveData).subscribe(
            () => {
                this.loading = false;
            },
            () => (this.loading = false)
        );
    }

    deleteLeaveRequest(index: number, leaveRequestId: number) {
        this.loading = true;
        this.leaveService.deleteLeaveRequest(leaveRequestId).subscribe(
            (deleteRes) => {
                this.loading = false;
                if (deleteRes) {
                    this.toastr.success('Request has been submitted successfully.','Success');
                    this.leaveRequestData.splice(index, 1);
                }
            },
            () => (this.loading = false)
        );
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
