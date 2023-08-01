import { ChangeDetectorRef, Component } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService, UploadService, UserAuthService } from "projects/common/src/lib";
import { AdmissionService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";
import domtoimage from 'dom-to-image';
import { jsPDF } from 'jspdf';

@Component({
    templateUrl: "./generate-qr-code.component.html",
    styleUrls: ["generate-qr-code.component.scss"],
})
export class GenerateQRCodeComponent {
    mobileAdmissionLink: any;
    schoolName: any;
    logoUrl: any;
    constructor(
        private spinner: NgxSpinnerService,
        private userService: UserAuthService,
        private roleService: RoleService,
        private uploadService: UploadService,
        private cd: ChangeDetectorRef
    ) {
    }

    ngOnInit() {
        this.getSchoolLogo();
        this.schoolName = this.userService.getSchoolName();
        if (this.schoolName == null || this.schoolName == undefined) {
            this.schoolName = window.sessionStorage.getItem('schoolName');
        }
        this.mobileAdmissionLink = 'https://schooladminportal.com/mobile-login?schoolCode=' + sessionStorage.getItem('orgCode');
    }

    getSchoolLogo() {
        const params = {
            module: 'School',
            fileName: 'logo',
            contentType: 'image/jpeg'
        };
        this.uploadService.getDocument(params).subscribe(res => {
            this.getBase64ImageFromUrl(res.URL)
                .then(result => this.logoUrl = result)
                .catch(err => console.error(err));
        });
    }

    async getBase64ImageFromUrl(imageUrl) {
        var res = await fetch(imageUrl);
        var blob = await res.blob();
      
        return new Promise((resolve, reject) => {
          var reader  = new FileReader();
          reader.addEventListener("load", function () {
              resolve(reader.result);
          }, false);
      
          reader.onerror = () => {
            return reject(this);
          };
          reader.readAsDataURL(blob);
        })
      }
      

      toPdf() {
        const dashboard = document.getElementById('dashboard');
        const dashboardHeight = dashboard.clientHeight;
        const dashboardWidth = dashboard.clientWidth;
        const options = { background: 'white', width: dashboardWidth, height: dashboardHeight };

        domtoimage.toPng(dashboard, options).then((imgData) => {
            const doc = new jsPDF(dashboardWidth > dashboardHeight ? 'l' : 'p', 'mm', [dashboardWidth, dashboardHeight]);
            const imgProps = doc.getImageProperties(imgData);
            console.log(doc.internal.pageSize.getWidth());
            const pdfWidth = doc.internal.pageSize.getWidth()-50;
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            doc.save(this.schoolName + '_QRCode.pdf');
        });
    }

    download(parent: any) {
        let parentElement = null

        parentElement = parent.qrcElement.nativeElement
            .querySelector("canvas")
            .toDataURL("image/png")

        if (parentElement) {
            // converts base 64 encoded image to blobData
            let blobData = this.convertBase64ToBlob(parentElement)
            // saves as image
            const blob = new Blob([blobData], { type: "image/png" })
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            // name of the file
            link.download = "Qrcode"
            link.click()
        }
    }

    private convertBase64ToBlob(Base64Image: string) {
        // split into two parts
        const parts = Base64Image.split(";base64,")
        // hold the content type
        const imageType = parts[0].split(":")[1]
        // decode base64 string
        const decodedData = window.atob(parts[1])
        // create unit8array of size same as row data length
        const uInt8Array = new Uint8Array(decodedData.length)
        // insert all character code into uint8array
        for (let i = 0; i < decodedData.length; ++i) {
            uInt8Array[i] = decodedData.charCodeAt(i)
        }
        // return blob image after conversion
        return new Blob([uInt8Array], { type: imageType })
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
