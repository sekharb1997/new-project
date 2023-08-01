import { Component, Output, EventEmitter } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { DocumentTemplateSetup } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DocumentTemplateSetupService } from "../../../core/service/document-template-setup.service";
import { AddEditDocumentTemplateComponent } from "../add-edit-document-template/add-edit-document-template.component";
import { RoleService, ChangeTemplateComponent } from "projects/common/src/lib";
import { APIConstant } from "../../../core/constant";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class DocumentTemplateSetupComponent {

    templateData: DocumentTemplateSetup[] = [];
    loading: boolean;
    total: number;
    previewModalRef: BsModalRef;
    documentModalRef: BsModalRef;
    @Output() change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private documentTemplateSetupService: DocumentTemplateSetupService,
        private modalService: BsModalService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.get();
    }

    private get() {
        this.loading = true;
        this.spinner.show();
        this.documentTemplateSetupService.get().subscribe((result) => {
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

    changeTemplate(rowIndex?: number, category?: any) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const feeData = this.templateData[rowIndex];
            initialState = {
                financeData: { ...feeData },
                reportCardTemplateUrl: `${APIConstant.updateDocumentTemplate}`,
                chooseTemplateUrl: `${APIConstant.updateDocumentTemplate}`
            };
        }

        this.previewModalRef = this.modalService.show(ChangeTemplateComponent, { initialState, class: "modal-lg" });
        this.previewModalRef.content.onClose.subscribe((result) => {
            this.get();
        });
    }

    addEditTemplate(rowIndex?: number) {
        let initialState = {
            template: this.templateData[rowIndex]
        };
        this.documentModalRef = this.modalService.show(AddEditDocumentTemplateComponent, { initialState, class: "modal-lg" });
        this.documentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
