import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FeeReceiptTemplate } from "models";
import { NgxSpinnerService } from 'ngx-spinner';
import { UploadService } from "projects/common/src/lib";
import { DomSanitizer } from "@angular/platform-browser";

@Component({
    templateUrl: "./preview-template.component.html",
    styleUrls: ["preview-template.component.scss"],
})
export class PreviewTemplateComponent implements OnInit {
    fileData: any;
    templateName: string;
    onClose: Subject<boolean> = new Subject();
    error: string;
    defaultPreview: any;
    previewUrl: any;

    constructor(
        private uploadService: UploadService,
        private bsModalRef: BsModalRef, private spinner: NgxSpinnerService,
        private domSanitizer: DomSanitizer
    ) {
    }

    ngOnInit() {
        this.getPreviewTemplate();
        this.templateName = this.fileData.file.name;
    }

    getPreviewTemplate() {
        this.previewUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.fileData.file.url);
        if (this.fileData.file.type === "csv") {
            this.defaultPreview = 'No Preview Available';
            const downloadLink = document.createElement('a');
    
            downloadLink.href = this.previewUrl;
            downloadLink.download = this.fileData.file.name;
            downloadLink.click();
        }
    }

    close() {
        this.bsModalRef.hide();
    }
}
