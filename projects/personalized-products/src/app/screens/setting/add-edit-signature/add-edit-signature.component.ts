import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { UploadService } from "projects/common/src/public-api";
import { Subject } from "rxjs";

@Component({
    templateUrl:'./add-edit-signature.component.html',
    styleUrls:["add-edit-signature.component.scss"],
})
export class AddEditSignatureComponent implements OnInit
{
    uploadedFile: File;
    onClose:Subject<boolean> = new Subject();
    designData:any;
    imageUrl: any;
    error:any;

    constructor(private bsModalRef : BsModalRef,
        private uploadService: UploadService,
        private spinner : NgxSpinnerService){

    }
    ngOnInit(): void {
       if(this.designData?.signatureUrl)
       {
        this.imageUrl = this.designData.signatureUrl;
       }
    }

    close()
    {
        this.bsModalRef.hide();
    }
        
    handleFileInput(files: FileList) {
        if (files.length > 0) {
            const file = files[0];

            if (file.type.includes('image')) {

                const reader = new FileReader();
                reader.readAsDataURL(file);
                this.uploadedFile = file;
                reader.onload = (_event) => {
                    this.imageUrl = reader.result;
                }
                //this.uploadedFile.emit(file);
            } else {
                this.error = "Only image file is allowed";
            }
        }
    }

    submit()
    {
        if(this.uploadedFile)
        {
        this.uploadService.uploadDocument('PersonalizedProducts', this.designData.productType+"/signature", "", this.uploadedFile).subscribe(() => {
            this.spinner.hide();
            this.bsModalRef.hide();
            this.onClose.next(true);
          }, (error) => {
            this.error = "Error occurred while uploading document."
          })   
        }
        else{
            this.error = "Please upload the "
        } 
    }
}