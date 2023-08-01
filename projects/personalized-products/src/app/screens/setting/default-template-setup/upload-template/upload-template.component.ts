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
export class UploadTemplateComponent implements OnInit {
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
        } else if (this.title === 'template') {
            if (this.row?.templateUrl) {
                this.previewUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.row?.templateUrl);
            }
        }
    }

    uploadedFile(file: File) {
        if (this.title === 'preview') {
            this.uploadedImage = file[0];
            if (this.uploadedImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.row.productType + '/Templates/Previews/' + this.row.templateName , '', this.uploadedImage).subscribe(() => {
                    this.close();
                })
            }
        } else if (this.title === 'template') {
            this.uploadedImage = file[0];
            if (this.uploadedImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.row.productType + '/Templates/' + this.row.templateName , '', this.uploadedImage).subscribe(() => {
                    this.close();
                })
            }
        }
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    close() {
        this.bsModalRef.hide();
    }

}