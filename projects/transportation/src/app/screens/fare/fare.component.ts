import { Component, OnInit, ViewChild } from "@angular/core";
import { Course, Classroom, Degree, Department } from "models";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
//import { SchoolService } from "../../core/service";
// import { AddEditSectionComponent } from "../../shared/components/add-edit-section/add-edit-section.component";
// import { AddEditDepartmentComponent } from "../../shared/components/add-edit-department/add-edit-department.component";
// import { addEditBusConfigComponent } from "../../shared/components/add-edit-degree/add-edit-degree.component";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { MessageService, RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { TransportService } from "../../core";
import { Bus } from "projects/model/bus";
import { Route } from "projects/model/route";
import { Fare } from "projects/model/fare";
import { CommonConstant } from "@academic-core";

@Component({
    templateUrl: "./fare.component.html",
    styleUrls: ["fare.component.scss"],
})
export class FareComponent implements OnInit {


    busFares: any;
    selectedBusFare: Fare;
    busFareList: Fare[] = [];
    busFareListBack: Fare[] = [];
    classModalRef: BsModalRef;
    showInactive = false;
    isEdit = false;
    selectedBusDetails: any = {
        bus: [],
        insurance: [],
        maintenance: []
    };

    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: 'id',
        direction: 'asc',
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    loadingIndicator = true;
    reorderable = true;
    userModalRef: BsModalRef;
    columns = [{ prop: 'username' }, { name: 'appName' }, { name: 'id', sortable: false }];
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    showNote = true;
    @ViewChild('aksharTable') table: any;

    constructor(private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private transportService: TransportService,
        private themeHelper: ThemeHelpersService,
        private router: Router,
        private roleService: RoleService) {

    }

    ngOnInit() {
        //this.spinner.show();
        this.getAllBusTypes();
    }

    getAllBusTypes() {
        this.selectedBusFare = null;
        this.spinner.show();
        this.transportService.getAllBusTypes().subscribe((response) => {
            this.spinner.hide();
            this.busFareList = [...response];
            this.busFareListBack = [...response];
        }, error => {
            this.spinner.hide();
        });
    }

    getAllBusTypeFares(item?: Fare) {
        this.selectedBusFare = item;
        this.busFares = [];
        this.spinner.show();
        this.transportService.getAllBusTypeFares(this.selectedBusFare.value).subscribe((response) => {
            this.spinner.hide();
            this.busFares = response;
        }, error => {
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.busFares = [];
              }
        });
    }

    selectedPageChange = () => {
        this.busFareList = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllBusTypes();
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getAllBusTypes();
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

    statusCheck(value) {
        return value;
    }

    cancel() {
        this.isEdit = !this.isEdit;
        this.getAllBusTypeFares(this.selectedBusFare);
    }

    editFares() {
        this.isEdit = !this.isEdit;
    }

    save() {
        this.spinner.show();
        this.transportService.addBusTypeFares(this.busFares).subscribe((response) => {
            this.spinner.hide();
            this.isEdit = false;
            this.getAllBusTypeFares(this.selectedBusFare);
        }, error => {
            this.spinner.hide();
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
