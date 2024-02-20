import { Component, OnInit, ViewChild } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService, UploadService } from "projects/common/src/lib";
import { PersonalizedProductsService } from "../../../core";
import { ChangeTemplateComponent } from "../change-template/change-template.component";
import { APIConstant } from "projects/personalized-products/src/app/core";
import { AddEditDefaultDesignSetupComponent } from "./add-edit/add-edit.component";
import { UploadDesignComponent } from "./upload-template/upload-template.component";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: 'default-design-setup',
    templateUrl: "./default-design-setup.component.html",
    styleUrls: ["default-design-setup.component.scss"],
})
export class DefaultDesignSetupComponent implements OnInit {
    productDesigns: any = [];
    productType: any = "";
    @ViewChild('designTable') table: any;
    profileTypes = ['Student', 'Employee'];
    profileType: any = 'Student';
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

    getPersonalizedProductDesignsBySchool() {
        if (this.productType != "") {
            this.loading = true;
            this.productService.getDefaultPersonalizedProductDesignsByProductType(this.productType, this.profileType).subscribe((response) => {
                this.loading = false;
                this.productDesigns = response;
            }, err => {
                this.productDesigns = [];
            });
        } else {
            this.productDesigns = [];
        }
    }

    addEditDesignSetup(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const tempData = this.productDesigns[rowIndex];
            initialState = {
                designData: { profileType: this.profileType, ...tempData },
            };
        } else {
            initialState = {
                designData: { profileType: this.profileType },
            };
        }

        this.modalRef = this.modalService.show(AddEditDefaultDesignSetupComponent, { initialState, class: "modal-lg" });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getPersonalizedProductDesignsBySchool();
            }
        });
    }

    deleteDesignSetup(rowIndex: any, id: number) {
        this.loading = true;
        this.productService.deleteDefaultPersonalizeProductDesign(id).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getPersonalizedProductDesignsBySchool();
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
        this.uploadModalRef = this.modalService.show(UploadDesignComponent, { initialState, class: "modal-md" });
        this.uploadModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getPersonalizedProductDesignsBySchool();
            }
        });
    }
}
