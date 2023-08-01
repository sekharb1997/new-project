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
    financeData: FeeReceiptTemplate;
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
        this.templateName = this.financeData.templateName;
    }

    getPreviewTemplate() {
        const params = {
            module: 'General',
            fileName: 'Templates/FeeTemplates/Previews/' + this.financeData.templateName
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            this.previewUrl = data ? this.domSanitizer.bypassSecurityTrustResourceUrl(data.URL) : '';
        }, err => {
            this.defaultPreview = 'No Preview Available';
        });
    }

    close() {
        this.bsModalRef.hide();
    }
}
