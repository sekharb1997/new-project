import { Component, ViewChild } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonConstant, RoleService } from 'projects/common/src/lib';
import { EmployeeService } from "../../../../../core/service/employee.service";
import { AddEditEmployeeDashboardLeaveTransactionComponent } from "../add-edit/add-edit.component";
import { EmployeeDashboardService } from "../../../../../core/service/employee-dashboard.service";

@Component({
    selector: "employee-dashboard-leave-transaction",
    templateUrl: "./leave-transaction.component.html",
    styleUrls: ["leave-transaction.component.scss"],
})
export class EmployeeDashboardLeaveTransactionComponent {
    employeeProfileId: number;
    leaveBalance: any = {};
    leaveData: any = [];
    search: { [key: string]: any } = {
        employeeProfileId: "",
        orderBy: "id",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number = 0;
    leaveTransactionModalRef: BsModalRef;
    @ViewChild("popTemplate", { static: true }) popTemplate;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private employeeService: EmployeeService,
        private employeeDashboardService: EmployeeDashboardService,
    ) { }


    ngOnInit() {
        this.employeeDashboardService.employeeData.subscribe((res) => {
            if (res) {
                this.employeeProfileId = res.employeeProfileId;
                this.getLeaveBalance();
                this.getLeaveTransaction();
            }
        })
    }

    selectedPageChange = (): void => {
        this.leaveData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getLeaveTransaction();
    }

    private getLeaveBalance() {
        this.spinner.show();
        this.employeeService.getMyLeaveBalance().subscribe((res) => {
            this.spinner.hide();
            if (res) {
                this.leaveBalance = {
                    Sick: res.Sick ? res.Sick : 0,
                    Casual: res.Casual ? res.Casual : 0,
                    Earned: res.Earned ? res.Earned : 0
                }
            }
        }, err => {
            this.spinner.hide();
            if (err == '406') {
                this.leaveBalance = {
                    Sick: 0,
                    Casual: 0,
                    Earned: 0
                };
                this.toastr.error('No leave balance data available.');
            }
        });
    }

    private getLeaveTransaction() {
        this.spinner.show();
        this.search.employeeProfileId = this.employeeProfileId
        this.employeeService.getMyLeaveTransactions().subscribe(
            (result: any) => {
                this.spinner.hide();
                this.total = result['totalElements'];
                this.leaveData = result['content'];
                const responseLength = result.content?.length;
                if (responseLength) {
                    if (responseLength === (this.selectedPageSize ?? 10)) {
                        this.pageSizes = [10, 20, 50, 100];
                        this.selectedPageSize = responseLength;
                    } else {
                        this.pageSizes = [10, 20, 50, 100, responseLength];
                        this.selectedPageSize = responseLength;
                    }
                }
            },
            () => {
                this.spinner.hide();
            }
        );
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getLeaveTransaction();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    addEditLeaveTransaction(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const leaveTransactionData = this.leaveData[rowIndex];
            leaveTransactionData['employeeProfileId'] = this.employeeProfileId;
            initialState = {
                leaveTransactionData: { ...leaveTransactionData },
            };
        } else {
            const leaveTransactionData = { employeeProfileId: this.employeeProfileId };
            initialState = {
                leaveTransactionData: { ...leaveTransactionData },
            };
        }

        this.leaveTransactionModalRef = this.modalService.show(AddEditEmployeeDashboardLeaveTransactionComponent, { initialState, class: "modal-lg" });
        this.leaveTransactionModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getLeaveBalance();
                this.getLeaveTransaction();
            }
        });
    }
}
