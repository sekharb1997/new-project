import { Component, OnInit, ViewChild } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService, UploadService } from "projects/common/src/lib";
import { PersonalizedProductsService } from "../../../core";
import { ChangeTemplateComponent } from "../change-template/change-template.component";
import { APIConstant } from "projects/personalized-products/src/app/core";
import { AddEditSignatureComponent } from "../add-edit-signature/add-edit-signature.component";

@Component({
    selector: 'design-setup',
    templateUrl: "./design-setup.component.html",
    styleUrls: ["design-setup.component.scss"],
})
export class DesignSetupComponent implements OnInit {
    productDesigns: any = [];
    @ViewChild('designTable') table: any;
    profileTypes = ['Student', 'Employee'];
    profileType: any = 'Student';
    loading: boolean = false;
    previewModalRef: BsModalRef;
    itemModalRef: BsModalRef;

    uploadedImage: File;
    image: string;

    constructor(private productService: PersonalizedProductsService,
        private modalService: BsModalService, private roleService: RoleService,
        private uploadService: UploadService,) { }

    ngOnInit() {
        this.getPersonalizedProductDesignsBySchool();
    }

    onProfileTypeChanged() {
        this.getPersonalizedProductDesignsBySchool();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    getPersonalizedProductDesignsBySchool() {
        this.loading = true;
        this.productService.getPersonalizedProductDesignsBySchool(this.profileType).subscribe((response) => {
            this.loading = false;
            this.productDesigns = response;
        },(error) => {
            this.loading = false;
            if(error.status === 406)
            {
                this.productDesigns = [];
            }
        })
    }

    changeTemplate(rowIndex?: number, productType?: any) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {

            initialState = {
                profileType: this.profileType,
                productType: productType,
                productDesign: this.productDesigns[rowIndex],
                reportCardTemplateUrl: `${APIConstant.defaultPersonalizedProductDesignsByProductType}`,
                chooseTemplateUrl: `${APIConstant.personalizedProductDesigns}`
            };
        }

        this.previewModalRef = this.modalService.show(ChangeTemplateComponent, { initialState, class: "modal-lg" });
        this.previewModalRef.content.onClose.subscribe((result) => {
            this.getPersonalizedProductDesignsBySchool();
        });
    }

    createPersonalizedProductDesigns() {
        this.productService.createPersonalizedProductDesignsFromDefaultSetup(this.profileType).subscribe((response) => {
            this.getPersonalizedProductDesignsBySchool();
        });
    }



    uploadSignature(rowIndex) {
        const initialState = {
            designData: this.productDesigns[rowIndex]
        };
        this.itemModalRef = this.modalService.show(AddEditSignatureComponent, { initialState, class: "modal-lg", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {
            this.getPersonalizedProductDesignsBySchool();
        });

    }


    openDocument = (document: { signatureUrl: string; }) => {
        window.open(document.signatureUrl, '_blank');
    }

    viewSignature(rowIndex) {
        this.openDocument(this.productDesigns[rowIndex]);
    }
}
