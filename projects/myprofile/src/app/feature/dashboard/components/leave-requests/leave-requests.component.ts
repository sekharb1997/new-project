import { Component, Input, Output, EventEmitter, ViewChild } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { EmployeeService } from "../../../../core/service/employee.service";
import { EmployeeDashboardService } from "../../../../core/service/employee-dashboard.service";
import { EmployeeLeaveRequest, EmployeeBasicInfo } from "models";
import { CommonConstant, ThemeHelpersService } from "projects/common/src/lib";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    selector: "employee-dashboard-leave-requests",
    templateUrl: "./leave-requests.component.html",
    styleUrls: ["leave-requests.component.scss"],
})
export class EmployeeDashboardLeaveRequestComponent {
    employeeProfileId: number;
    @Input() employeeDetail: EmployeeBasicInfo;
    @Input() employeeData: EmployeeLeaveRequest[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        employeeProfileId: "",
        orderBy: "startDate",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    employeeForm: FormGroup;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    @Output() leaveRequestsDataChange = new EventEmitter<EmployeeLeaveRequest[]>();

    constructor(
        private formBuilder: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeService: EmployeeService,
        private employeeDashboardService: EmployeeDashboardService,
        private themeHelper: ThemeHelpersService,
        private spinner: NgxSpinnerService
    ) {
        this.createForm();
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'reload:leave:request') {
                this.getLeaveRequest();
            }
        });
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            leaveRequestId: ["", [Validators.required]],
            employeeBasicInfoDTO: this.formBuilder.group({
                employeeId: ["", [Validators.required]],
                namePrefix: [null],
                firstName: ["", [Validators.required]],
                middleName: [""],
                lastName: ["", [Validators.required]],
            }),
            leaveType: ["", [Validators.required]],
            description: [null],
            startDate: ["", [Validators.required]],
            endDate: ["", [Validators.required]],
            requestStatus: ["", [Validators.required]],
            comments: [null],
            actionTakenBy: [null],
            actionTakenTs: [null],
            qualification: [null],
        });
    }
    ngOnInit() {
        this.employeeDashboardService.employeeData.subscribe((data) => {
            if (data) {
                this.employeeDetail = data;
                this.employeeProfileId = data.employeeProfileId;
                this.search.employeeProfileId = data.employeeProfileId;
            }
            this.getLeaveRequest();
        });
    }

    selectedPageChange = (): void => {
        this.employeeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getLeaveRequest();
    }

    getLeaveRequest() {
        this.spinner.show();
        this.employeeService.getMyLeaveRequests(this.search).subscribe((result) => {
            const data = [...result.content];
            this.total = result['totalElements'];
            this.employeeData = data;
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
            this.spinner.hide();
        }, (error) => {
            this.spinner.hide();
        });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getLeaveRequest();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

}
