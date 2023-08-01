import { Component, Output, EventEmitter } from "@angular/core";
import { CommonConstant } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { SalaryComponentService } from "@finance-core";
import { SalaryComponent } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditSalaryComponent } from '../add-edit/add-edit.component';
import { RoleService } from "projects/common/src/lib";
@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class SalaryListComponent {

    salaryComponentData: SalaryComponent[] = [];
    temp: SalaryComponent[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "componentName",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    isActive: string = 'Y';
    showInactive = false;
    salaryComponentModalRef: BsModalRef;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private salaryComponentService: SalaryComponentService,
        private modalService: BsModalService,
        private roleService: RoleService
    ) {
    }

    ngOnInit() {
        this.get();
    }

    get() {
        this.loading = true;
        this.spinner.show();
        let searchParams = Object.assign(this.search, {});
        searchParams['showInactive'] = this.showInactive;
        this.salaryComponentService.get(searchParams).subscribe((result) => {
            this.salaryComponentData = result;
            this.temp = result;
            this.total = this.salaryComponentData.length;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.salaryComponentData = [];
            this.temp = [];
            this.total = 0;
            this.loading = false;
            this.spinner.hide();
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.get();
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

    filterSalaryComponent(event) {
        let filterData = [];
        if (event.target.checked) {
            filterData = this.temp.filter(ele => ele['isActive'] == 'Y');
        } else {
            filterData = this.temp.filter(ele => ele['isActive'] == 'N');
        }
        this.salaryComponentData = filterData;
    }

    addEditSalaryComponent(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const salaryData = this.salaryComponentData[rowIndex];
            initialState = {
                financeData: { ...salaryData },
            };
        } else {
            initialState = {
                financeData: null,
            };
        }

        this.salaryComponentModalRef = this.modalService.show(AddEditSalaryComponent, { initialState, class: "modal-lg" });
        this.salaryComponentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
