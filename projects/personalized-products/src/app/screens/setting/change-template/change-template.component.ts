import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { NgxSpinnerService } from 'ngx-spinner';
import { DomSanitizer } from "@angular/platform-browser";
import { DocumentTemplateSetup } from "models";
import { PersonalizedProductsService } from "../../../core";
import { AppService } from "projects/common/src/public-api";
import { ToastrService } from "ngx-toastr";
declare var $: any;

@Component({
    templateUrl: "./change-template.component.html",
    styleUrls: ["change-template.component.scss"],
})
export class ChangeTemplateComponent implements OnInit {
    
    onClose: Subject<boolean> = new Subject();
    error: string;
    templateData: any = [];
    designs: any = [];
    selectedTemplate: any;
    reportCardTemplateUrl: string;
    chooseTemplateUrl: string;
    productDesign:any;
    profileType: any;
    productType:any;

    constructor(
        private _libService : AppService,
        private productService: PersonalizedProductsService,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private domSanitizer: DomSanitizer,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        console.log("productDesign "+JSON.stringify(this.productDesign))
        this.getPreviewTemplate();
    }

    getPreviewTemplate() {
        let data = {
            productType: this.productType,
            profileType: this.profileType
        };
        this.spinner.show();
        this._libService.getDocumentTemplates(data, this.reportCardTemplateUrl).subscribe((data) => {
            this.designs = data;
            this.templateData = data;

            this.templateData.forEach(item => {
                item.id = item.designCode,
                item.previewUrlForTs = item.previewUrl;
                item.previewUrl = item.previewUrl ? this.domSanitizer.bypassSecurityTrustResourceUrl(item.previewUrl) : '';
                if(this.productDesign?.designCode == item.id)
                {
                    item['active'] = 'selected';
                }
            })
            this.spinner.hide();
        }, err => {
            this.spinner.hide();
            console.log(err);
        });
    }

    chooseTemplate() {
        this.spinner.show();
        const payload = this.productDesign;
        payload['designCode'] = this.selectedTemplate['id'];
        payload['displayName'] = this.selectedTemplate['displayName'];    
        console.log('  payload '+JSON.stringify(payload));

         this._libService.updateDocumentTemplate(payload, this.chooseTemplateUrl).subscribe((data) => {
             this.spinner.hide();
             this.toastr.success('Request has been submitted successfully.','Success');
         }, err => {
            this.spinner.hide();
         });
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    close() {
        this.bsModalRef.hide();
    }

    download(preview) {
        window.open(preview, '_blank');
    }

    onCardClick(selectedTemplate) {
        console.log('selected Template '+JSON.stringify(selectedTemplate))
        this.selectedTemplate = selectedTemplate;
    }
}
