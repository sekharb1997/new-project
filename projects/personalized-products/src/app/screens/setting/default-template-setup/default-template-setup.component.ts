import { Component, OnInit, ViewChild } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService, UploadService } from "projects/common/src/lib";
import { PersonalizedProductsService } from "../../../core";
import { ChangeTemplateComponent } from "../change-template/change-template.component";
import { APIConstant } from "projects/personalized-products/src/app/core";
import { AddEditDefaultTemplateSetupComponent } from "./add-edit/add-edit.component";
import { UploadTemplateComponent } from "./upload-template/upload-template.component";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: 'default-template-setup',
    templateUrl: "./default-template-setup.component.html",
    styleUrls: ["default-template-setup.component.scss"],
})
export class DefaultTemplateSetupComponent implements OnInit {
    productDesigns: any = [];
    productType: any = "";
    profileTypes = ['Student', 'Employee'];
    profileType: any = 'Student';
    @ViewChild('designTable') table: any;

    loading: boolean = false;
    uploadModalRef: BsModalRef;
    modalRef: BsModalRef;

    uploadedImage: File;
    image: string;

    constructor(private productService: PersonalizedProductsService,
        private modalService: BsModalService, private roleService: RoleService,
        private uploadService: UploadService,
        private toastr: ToastrService) { }

    ngOnInit() {
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    getPersonalizedProductTemplatesBySchool() {
        if (this.productType != "") {
            this.loading = true;
            this.productService.getDefaultPersonalizedProductTemplatesByProductType(this.productType, this.profileType).subscribe((response) => {
                this.loading = false;
                this.productDesigns = response;
            }, err => {
                this.productDesigns = [];
            });
        } else {
            this.productDesigns = [];
        }
    }

    addEditTemplateSetup(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const data = this.productDesigns[rowIndex];
            initialState = {
                templateData: { profileType: this.profileType, ...data },
            };
        } else {
            initialState = {
                templateData: { profileType: this.profileType },
            };
        }

        this.modalRef = this.modalService.show(AddEditDefaultTemplateSetupComponent, { initialState, class: "modal-lg" });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getPersonalizedProductTemplatesBySchool();
            }
        });
    }

    deleteTemplateSetup(rowIndex: any, id: number) {
        this.loading = true;
        this.productService.deleteDefaultPersonalizeProductTemplate(id).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getPersonalizedProductTemplatesBySchool();
            },
            () => (this.loading = false)
        );
    }

    upload(row, type, title) {
        let initialState = {
            title: title,
            type: type,
            row: row
        };
        this.uploadModalRef = this.modalService.show(UploadTemplateComponent, { initialState, class: "modal-md" });
        this.uploadModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getPersonalizedProductTemplatesBySchool();
            }
        });
    }
}
