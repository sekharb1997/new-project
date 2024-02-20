import { Component, Output, EventEmitter } from "@angular/core";
import {
    CommonConstant, LookupService,
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { Concession, FeeHead } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditConcessionkPopupComponent } from './add-edit-popup/add-edit-popup.component';
import { FinanceService } from "@finance-core";
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";
@Component({
    templateUrl: "./concession.component.html",
    styleUrls: ["concession.component.scss"],
})
export class ConcessionComponent {
    title: string = "Concession";
    concessionData: Concession[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "rollNbr",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    modalRef: BsModalRef;
    feeHeadsList: FeeHead[] = [];

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private financeService: FinanceService,
        private lookupService: LookupService,
        private roleService: RoleService,
        private toastr: ToastrService

    ) {
    }

    ngOnInit() {
        this.getConcession();
        this.getFeeHeads();
    }

    private getConcession() {
        this.loading = true;
        this.spinner.show();
        this.financeService.getConcession().subscribe(
            (result) => {
                this.concessionData = result;
                this.total = result.length;
                this.loading = false;
                this.spinner.hide();
            },
            () => {
                this.loading = false;
                this.spinner.hide();
            }
        );
    }

    private getFeeHeads() {
        this.lookupService.getFeeHeads({}).subscribe((response) => {
            response.map((x) => (x.isActive = x.isActive === "Y"));
            this.feeHeadsList = [...response];
        });
    }

    addEditRequest(rowIndex?: number) {
        const concessionRequestData = this.concessionData[rowIndex];
        const initialState = {
            concessionRequestData: { ...concessionRequestData },
            feeHeadsList: this.feeHeadsList
        };
        this.modalRef = this.modalService.show(AddEditConcessionkPopupComponent, { initialState });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getConcession();
            }
        });
    }

    deleteRequest(index: number, concessionId: number) {
        this.loading = true;
        this.financeService.deleteConcession(concessionId).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getConcession();
            },
            () => (this.loading = false)
        );
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getConcession();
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

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
