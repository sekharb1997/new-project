import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { DocumentTemplateSetup, FeeHead, FeeReceiptTemplate } from "models";
import { NgxSpinnerService } from 'ngx-spinner';
import { FeeReceiptTemplateService } from "@finance-core";
import { NguCarouselConfig } from "@ngu/carousel";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: "app-add-edit-fee-receipt-template",
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditFeeReceiptTemplateComponent implements OnInit {
    financeData: FeeReceiptTemplate;
    templateData: DocumentTemplateSetup[];
    onClose: Subject<boolean> = new Subject();
    feeReceiptForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    selectedTemplate: any;
    tableData: any;
    feeHeadsList: FeeHead[] = [];
    public carouselTile: NguCarouselConfig = {
        grid: { xs: 1, sm: 1, md: 1, lg: 1, all: 0 },
        slide: 1,
        speed: 250,
        point: {
            visible: true
        },
        load: 2,
        velocity: 0,
        touch: true,
        easing: 'cubic-bezier(0, 0, 0.2, 1)'
    };

    constructor(
        private feeReceiptTemplateService: FeeReceiptTemplateService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.financeData?.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
        this.selectAllForDropdownItems(this.feeHeadsList);
    }

    selectAllForDropdownItems(items: any[]) {
        let allSelect = items => {
            items.forEach(element => {
                element['selectedAllGroup'] = 'selectedAllGroup';
            });
        };

        allSelect(items);
    }

    private createForm() {
        this.feeReceiptForm = this.formBuilder.group({
            id: [null],
            headerLine1: ['', [Validators.required]],
            headerLine2: [''],
            headerLine3: [''],
            feeHeadList: [null, [Validators.required]]
        });
    }

    private setFormData() {
        const feeReceiptData: any = { ...this.financeData };
        const data = {
            id: feeReceiptData.id,
            headerLine1: feeReceiptData.headerLine1,
            headerLine2: feeReceiptData.headerLine2,
            headerLine3: feeReceiptData.headerLine3,
            feeHeadList: feeReceiptData.feeHeadList
        };
        this.feeReceiptForm.patchValue(data);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    download = (preview) => {
        window.open(preview, '_blank');
    }

    onCardClick = (selectedTemplate) => {
        this.selectedTemplate = selectedTemplate;
    }

    save(event: any) {
        if (this.feeReceiptForm.invalid) {
            return;
        }
        this.isFormSubmitted = true;
        if (!this.isEdit && this.tableData.some(template => template.templateName === this.selectedTemplate.templateName)) {
            this.error = "This template is already available";
            return;
        }
        this.spinner.show();
        const formValue = this.feeReceiptForm.value;
        const payload = {
            ...formValue,
            templateName: (this.selectedTemplate ?? this.financeData).templateName,
            displayName: (this.selectedTemplate ?? this.financeData).displayName,
            description: (this.selectedTemplate ?? this.financeData).description
        }
        const feeReceiptCall = this.isEdit ? this.feeReceiptTemplateService.update(null, payload) : this.feeReceiptTemplateService.add(payload);
        feeReceiptCall.subscribe(() => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            this.spinner.hide();
            if (error.status === 400) {
                this.error = error['error'].message;
            } else if (error.status === 406) {
                this.error = error['error'].message;
            }
        });
    }
}
