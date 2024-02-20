import { Component, Output, EventEmitter } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { FeeHead, FeeReceiptTemplate } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditFeeReceiptTemplateComponent } from '../add-edit/add-edit.component';
import { FeeReceiptTemplateService } from "@finance-core";
import { PreviewTemplateComponent } from "../preview-template/preview-template.component";
import { DomSanitizer } from "@angular/platform-browser";
import { LookupService } from "projects/common/src/public-api";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class FeeReceiptTemplateComponent {

    templateData: FeeReceiptTemplate[] = [];
    loading: boolean;
    total: number;
    feeReceiptModalRef: BsModalRef;
    previewModalRef: BsModalRef;
    feeHeadsList: FeeHead[] = [];

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private feeReceiptTemplateService: FeeReceiptTemplateService,
        private modalService: BsModalService,
        private sanitizer: DomSanitizer,
        private lookupService: LookupService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.getFeeHeads();
        this.get();
    }

    private get() {
        this.loading = true;
        this.spinner.show();
        this.feeReceiptTemplateService.get().subscribe((result) => {
            this.templateData = result;
            this.total = this.templateData.length;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
        });
    }

    showPreview(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const feeData = this.templateData[rowIndex];
            initialState = {
                financeData: { ...feeData },
            };
        }
        this.previewModalRef = this.modalService.show(PreviewTemplateComponent, { initialState, class: "modal-lg" });
    }

    deleteFeeReceiptTemplate(rowIndex: number, id: number) {
        this.feeReceiptTemplateService.removeByParams({ templateId: id }).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');;
            this.templateData.splice(rowIndex, 1);
        });
    }

    private getFeeHeads() {
        this.lookupService.getFeeHeads({}).subscribe((response) => {
            response.map((x) => (x.isActive = x.isActive === "Y"));
            this.feeHeadsList = [...response];
        });
    }

    addEditFeeReceiptTemplate(rowIndex?: number) {
        let initialState: {
            templateData: any[] | undefined[];
            financeData: {
                id: number;
                headerLine1: string;
                headerLine2: string;
                headerLine3: string;
            };
            feeHeadsList: any[],
            tableData: any[];
        };
        this.spinner.show();
        if (rowIndex >= 0) {
            const feeData = this.templateData[rowIndex];
            initialState = {
                templateData: [],
                feeHeadsList: this.feeHeadsList,
                financeData: {
                    ...feeData
                },
                tableData: this.templateData,
            };
            this.invokeModal(initialState);
        } else {
            this.feeReceiptTemplateService.getFeeTemplates({
                isDefault: true,
                includePreviews: true
            }).subscribe((templates: any[]) => {
                templates.forEach(res => {
                    res.downloadUrl = res.previewUrl;
                    res.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(res.previewUrl);
                });
                initialState = {
                    templateData: templates,
                    financeData: null,
                    feeHeadsList: this.feeHeadsList,
                    tableData: this.templateData
                };
                this.invokeModal(initialState);
            });
        }
    }

    invokeModal = (initialState) => {
        this.feeReceiptModalRef = this.modalService.show(AddEditFeeReceiptTemplateComponent, { initialState, class: "modal-lg" });
        this.spinner.hide();
        this.feeReceiptModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }
}
