import { Component, OnInit, Output, ViewChild, EventEmitter } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { MessageService, RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonConstant } from "@academic-core";
import { TransportService } from "../../core";
import Swal from 'sweetalert2';
import { BusStop } from "projects/model/busStop";
import { AddEditBusStopComponent } from "../../shared/components/add-edit-busStop/add-edit-busStop.component";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./bus-stops.component.html",
    styleUrls: ["bus-stops.component.scss"],
})
export class BusStopsComponent implements OnInit {

    busStops: BusStop[] = [];
    temp: BusStop[] = [];
    searchString;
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
    @ViewChild('aksharTable') table: any;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private spinner: NgxSpinnerService,
        private transportService: TransportService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private toaster: ToastrService,
    ) { }

    ngOnInit() {
        this.spinner.show();
        this.getAllBusStops();
    }

    selectedPageChange = () => {
        this.busStops = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllBusStops();
    }

    private getAllBusStops() {
        this.loading = true;
        this.spinner.show();

        this.transportService.getAllBusStops(this.search).subscribe((result: any) => {
            this.busStops = result['content'];
            this.temp = result['content'];
            this.total = result['totalElements'];
            const responseLength = result.content.length;
            if (responseLength <= (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
            this.loading = false;
            this.loadingIndicator = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.busStops = [];
              }
        });
    }

    updateFilter() {
        const val = this.searchString.toLowerCase();
        const temp = this.temp.filter(d => {
            return d.stopName.toLowerCase().indexOf(val) !== -1
                || !val;
        });
        console.log(temp)
        this.busStops = temp;
        this.search.page = 0;
        this.total = this.busStops.length;
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getAllBusStops();
        // this.getAllEmployeeData();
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

    deleteBusStops(modal: any, index: number, busStopId: number) {
        this.loading = true;
        this.transportService.deleteBusStops(busStopId).subscribe(
            () => {
                this.loading = false;
                Swal.fire({
                    title: 'Deleted!',
                    text: 'Bus Stop has been deleted.',
                    icon: 'success',
                    allowOutsideClick: false
                });
                this.getAllBusStops();
            },
            (error) => {
                this.loading = false;
                if (error.status === 406 || error.status === 400) {
                    this.toaster.error(error['error'].message);
                  }
                  else {
                      this.toaster.error('There is some error', 'Error');
                  }
            }
        );
    }

    addEditBusStops(rowIndex?: number, isEdit?: boolean) {
        const userData = this.busStops[rowIndex];
        const initialState = {
            busStop: { ...userData, isEdit: isEdit },
            isEdit: isEdit
        };
        this.userModalRef = this.modalService.show(AddEditBusStopComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getAllBusStops();
            }
        });

    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
