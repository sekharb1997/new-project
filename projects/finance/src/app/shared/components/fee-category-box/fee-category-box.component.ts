import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { LookupCategory } from 'models';
import { FeeCategoryMappingService } from "projects/finance/src/app/core/service/fee-category-mapping.service";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";

@Component({
    templateUrl: "./fee-category-box.component.html",
    styleUrls: ["fee-category-box.component.scss"],
})
export class FeeCategoryBoxComponent implements OnInit {
    feeCategory: string;
    feeCategoryForm: FormGroup;
    studentProfileId: number;
    onClose: Subject<boolean> = new Subject();
    feeCategories: any[] = [];
    error: string;
    isEdit: boolean;
    lookupCategory: any = LookupCategory;

    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private formBuilder: FormBuilder,
        private feeCategoryMappingService: FeeCategoryMappingService
    ) {
       
    }

    private createForm() {
        this.feeCategoryForm = this.formBuilder.group({
            category: [this.feeCategory, [Validators.required]],
        })
    }
    
    ngOnInit() {
        this.createForm();
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    updateFeeCategory() {
        if (this.feeCategoryForm.value['category'] == null || this.feeCategoryForm.value['category'] == '') {
            this.toastr.error("Please select fee category");
            return;
        }
        const params = [{
            studentProfile: {
                studentProfileId: this.studentProfileId
            },
            feeCategory: this.feeCategoryForm.value['category']
        }];
        this.spinner.show();
        this.feeCategoryMappingService.updateStudentFeeCategoryMapping(params).subscribe((result) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            console.log(error);
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }
}
