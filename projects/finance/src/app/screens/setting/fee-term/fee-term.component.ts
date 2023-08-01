import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { FeeHead, TermsList } from "models";
import { AddEditFeeComponent } from "./add-edit-fee/add-edit-fee.component";
import { AddEditTermComponent } from "./add-edit-term/add-edit-term.component";
import { FinanceService } from "@finance-core";
import { NgxSpinnerService } from "ngx-spinner";
import { ActivatedRoute } from '@angular/router';
import { LookupService, RoleService, ThemeHelpersService } from "projects/common/src/lib";

@Component({
    templateUrl: "./fee-term.component.html",
    styleUrls: ["fee-term.component.scss"],
})
export class FinanceFeeTermComponent implements OnInit {
    title: string = "class";
    selectedFees: FeeHead;
    feeHeadsList: FeeHead[] = [];
    feeHeadsListBack: FeeHead[] = [];
    feeModalRef: BsModalRef;
    searchheadName: string;
    loading: boolean;
    showInactive = false;
    showInactiveTerm = false;
    termsList: any = [];
    term: any = {};

    constructor(private modalService: BsModalService,
        private financeService: FinanceService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private activedRoute: ActivatedRoute,
        private cd: ChangeDetectorRef,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService) {
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'update:terms') {
                this.term = data[1];
            }
        });
    }

    getFeeHeads() {
        this.showInactiveTerm = false;
        this.loading = true;
        this.spinner.show();
        this.lookupService.getFeeHeads(this.showInactive).subscribe((response) => {
            if (response) {
                response.map((x) => (x.isActive = x.isActive === "Y"));
                this.feeHeadsList = [...response];
                this.feeHeadsListBack = [...response];
                // if(this.feeHeadsList && this.feeHeadsList.length > 0) {
                //     this.feeHeadsList.forEach(item=> {
                //         if(item.termsList && item.termsList.length > 0) {
                //            const terms = item.termsList.filter((x) => (x.isActive === "Y"));
                //            item.termsList = terms;
                //         }
                //     })
                // }
                if (this.selectedFees?.feeHeadSetupId) {
                    const index = this.feeHeadsList.findIndex(f => f.feeHeadSetupId === this.selectedFees?.feeHeadSetupId);
                    this.selectedFees = this.feeHeadsList[index];
                }
            }
            this.getQueryData();
            this.loading = false;
            this.spinner.hide();
        }, err=> {
            if(err.status === 406) {
                this.loading = false;
                this.spinner.hide();
                this.feeHeadsList = [];
                this.feeHeadsListBack = [];
            }
        });
    }

    getFeeTerms(item) {
        this.selectedFees = item;
        if (!this.showInactiveTerm) {
            this.termsList = this.selectedFees?.termsList.filter(x => x.isActive === "Y");
        } else {
            this.termsList = this.selectedFees?.termsList.filter(x => x.isActive === "N");
        }
    }

    ngOnInit() {
        this.getFeeHeads();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.searchheadName = params.searchheadName;
            this.searchSelectionEvent();
        });
    }

    searchSelectionEvent() {
        if (this.searchheadName && this.searchheadName !== "") {
            this.feeHeadsList = this.feeHeadsListBack.filter((x) => x.headName.toLowerCase().includes(this.searchheadName.toLowerCase()));
        } else {
            this.feeHeadsList = [...this.feeHeadsListBack];
        }
    }

    addEditFee(isAdd) {
        const initialState = {
            feeData: isAdd ? {} : { ...this.selectedFees },
        };
        this.feeModalRef = this.modalService.show(AddEditFeeComponent, { initialState });
        this.feeModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getFeeHeads();
            }
        });
    }

    editFee() {
        this.selectedFees.isActive = this.selectedFees.isActive ? "Y" : "N";
        this.financeService.updateFeeHeads(this.selectedFees).subscribe((result) => {
            if (result) {
                this.getFeeHeads();
            }
        });
    }

    addeditTerm(data?: TermsList) {
        const initialState = {
            feeData: { ...this.selectedFees },
            termData: { ...data },
        };
        this.feeModalRef = this.modalService.show(AddEditTermComponent, { initialState });
        this.feeModalRef.content.onClose.subscribe((result) => {
            if (result) {
                const dataIndex = this.selectedFees?.termsList.findIndex(item => item.feeTermSetupId == this.term.feeTermSetupId)
                const termIndex = this.termsList.findIndex(item => item.feeTermSetupId == this.term.feeTermSetupId)
                const tms = this.selectedFees?.termsList.filter(item => item.feeTermSetupId == this.term.feeTermSetupId);
                if (tms && tms.length == 0) {
                    this.selectedFees?.termsList.push(this.term);
                    this.termsList.push(this.term);
                    console.log('terms', this.termsList);
                    this.getFeeTerms(this.selectedFees);
                    this.cd.markForCheck();
                    if (this.selectedFees && this.selectedFees.feeHeadSetupId) {
                        this.financeService.getFeeHeadsTerms(this.selectedFees.feeHeadSetupId);
                    }
                } else {
                    this.selectedFees?.termsList.splice(this.selectedFees?.termsList.findIndex(item => item.feeTermSetupId == this.term.feeTermSetupId), 1);
                    this.termsList.splice(this.termsList.findIndex(item => item.feeTermSetupId == this.term.feeTermSetupId), 1);
                    this.cd.markForCheck();

                    this.selectedFees?.termsList.splice(dataIndex, 0, this.term);
                    this.termsList.splice(termIndex, 0, this.term);
                    this.cd.markForCheck();
                }
            }
        });
    }

    filterFeeHead() {

    }

    filterFeeTerm() {

    }

    // delete(modal: any, isCourse: boolean, data: any) {
    //     let deleteService;
    //     if (isCourse) {
    //         deleteService = this.financeService.deleteFeeHeads(data.feeHeadSetupId);
    //     } else {
    //         deleteService = this.schoolService.deleteSection(data.classroomId);
    //     }
    //     deleteService.subscribe((deleteRes) => {
    //         // this.loading = false;
    //         if (deleteRes) {
    //             modal.fire();
    //             this.getFeeHeads();
    //         }
    //     });
    // }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
