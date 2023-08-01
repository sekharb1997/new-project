import { Component, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { BsModalRef } from "ngx-bootstrap/modal";
import { UploadService } from "projects/common/src/public-api";
import { Subject } from "rxjs";


@Component({
    templateUrl: "./upload-template.component.html",
    styleUrls: ["upload-template.component.scss"],
})
export class UploadDesignComponent implements OnInit {
    onClose: Subject<boolean> = new Subject();
    uploadedImage: any;
    title: any;
    type: any;
    row: any;
    previewUrl: any;

    constructor(private bsModalRef: BsModalRef,
        private uploadService: UploadService,
        private domSanitizer: DomSanitizer) {

    }
    ngOnInit(): void {
        if (this.title === 'preview') {
            if (this.row?.previewUrl) {
                this.previewUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.row?.previewUrl);
            }
        } else if (this.title === 'front') {
            if (this.row?.frontDesignUrl) {
                this.previewUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.row?.frontDesignUrl);
            }
        } else if (this.title === 'back') {
            if (this.row?.backDesignUrl) {
                this.previewUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.row?.backDesignUrl);
            }
        }
    }

    uploadedFile(file: File) {
        if (this.title === 'preview') {
            this.uploadedImage = file[0];
            if (this.uploadedImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.row.productType + '/Designs/Previews/' + this.row.designCode , '', this.uploadedImage).subscribe(() => {
                    this.close();
                });
            }
        } else if (this.title === 'front') {
            this.uploadedImage = file[0];
            if (this.uploadedImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.row.productType + '/Designs/' + this.row.designCode + '/front.' + this.uploadedImage.type, '', this.uploadedImage).subscribe(() => {
                    this.close();
                });
            }
        } else if (this.title === 'back') {
            this.uploadedImage = file[0];
            if (this.uploadedImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.row.productType + '/Designs/' + this.row.designCode + '/back.' + this.uploadedImage.type, '', this.uploadedImage).subscribe(() => {
                    this.close();
                });
            }
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }
}