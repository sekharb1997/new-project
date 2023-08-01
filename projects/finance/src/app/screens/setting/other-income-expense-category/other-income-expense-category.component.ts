import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { FeeHead, TermsList } from "models";
import { FinanceService } from "@finance-core";
import { NgxSpinnerService } from "ngx-spinner";
import { ActivatedRoute } from '@angular/router';
import { LookupService, RoleService } from "projects/common/src/lib";
import { AddEditCategoryComponent } from "./add-edit-category/add-edit-category.component";
import { AddEditSubCategoryComponent } from "./add-edit-sub-category/add-edit-sub-category.component";

@Component({
    templateUrl: "./other-income-expense-category.component.html",
    styleUrls: ["other-income-expense-category.component.scss"],
})
export class OtherIncomeExpenseCategoryComponent implements OnInit {
    title: string = "class";
    selectedCategory: any;
    otherIncomeExpenseCategories: any[] = [];
    otherIncomeExpenseCategoriesListBack: any[] = [];
    categoryModalRef: BsModalRef;
    searchheadName: string;
    loading: boolean;
    showInactive = false;
    showInactiveSubCategory = false;
    subCategoriesList: any = [];

    constructor(private modalService: BsModalService,
        private financeService: FinanceService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private activedRoute: ActivatedRoute,
        private cd: ChangeDetectorRef,
        private roleService: RoleService) { }

    getOtherIncomeExpenseCategories() {
        this.showInactiveSubCategory = false;
        this.loading = true;
        this.spinner.show();
        this.financeService.getOtherIncomeExpenseCategory(this.showInactive).subscribe((response) => {
            response.map((x) => (x.isActive = x.isActive === "Y"));
            this.otherIncomeExpenseCategories = response;
            this.otherIncomeExpenseCategoriesListBack = [...response];
            if (this.selectedCategory?.id) {
                const index = this.otherIncomeExpenseCategories.findIndex(f => f.id === this.selectedCategory?.id);
                this.selectedCategory = this.otherIncomeExpenseCategories[index];
            }
            this.getQueryData();
            this.loading = false;
            this.spinner.hide();
        }, err => {
            this.loading = false;
            this.spinner.hide();
            if (err.status === 406) {
                this.otherIncomeExpenseCategories = [];
            }
        });
    }

    getSubCategories(item) {
        this.selectedCategory = item;
        if (!this.showInactiveSubCategory) {
            this.subCategoriesList = this.selectedCategory?.subCategoryList.filter(x => x.isActive === "Y");
        } else {
            this.subCategoriesList = this.selectedCategory?.subCategoryList.filter(x => x.isActive === "N");
        }
    }

    ngOnInit() {
        this.getOtherIncomeExpenseCategories();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.searchheadName = params.searchheadName;
            this.searchSelectionEvent();
        });
    }

    searchSelectionEvent() {
        if (this.searchheadName && this.searchheadName !== "") {
            this.otherIncomeExpenseCategories = this.otherIncomeExpenseCategoriesListBack.filter((x) => x['categoryName'].toLowerCase().includes(this.searchheadName.toLowerCase()));
        } else {
            this.otherIncomeExpenseCategories = [...this.otherIncomeExpenseCategoriesListBack];
        }
    }

    addEditCategory(isAdd) {
        const initialState = {
            categoryData: isAdd ? {} : { ...this.selectedCategory },
        };
        this.categoryModalRef = this.modalService.show(AddEditCategoryComponent, { initialState });
        this.categoryModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getOtherIncomeExpenseCategories();
            }
        });
    }

    addEditSubCategory(data?: TermsList) {
        const initialState = {
            categoryData: { ...this.selectedCategory },
            subCategoryData: { ...data },
        };
        this.categoryModalRef = this.modalService.show(AddEditSubCategoryComponent, { initialState });
        this.categoryModalRef.content.onClose.subscribe((result) => {
            console.log(result);
            if (result) {
                this.selectedCategory?.subCategoryList.push(initialState.subCategoryData);
                this.getSubCategories(this.selectedCategory);
                this.cd.markForCheck();
                console
                // if (this.selectedCategory && this.selectedCategory.id) {
                //     this.financeService.getFeeHeadsTerms(this.selectedCategory.feeHeadSetupId);
                // }
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
