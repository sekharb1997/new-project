import { Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { Admission } from "models";
import { AdmissionService, Images } from '@admission-core';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { NgxSpinnerService } from "ngx-spinner";
import Swal from "sweetalert2";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./dashboard.component.html",
    styleUrls: ["dashboard.component.scss"],
})
export class AdmissionDashboardComponent {
    enquiryData: Admission;
    enquiryId: number;
    defaultImage: string = Images.user;

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private uploadService: UploadService,
        private roleService: RoleService,
        private admissionService: AdmissionService,
        private spinner: NgxSpinnerService,
        private toast: ToastrService
    ) { }

    ngOnInit() {
        this.getRouteParams();
    }

    getAdmissionForm = () => {
        const data = {
            module: 'StudentAdmissionForms',
            fileName: this.enquiryId,
        };
        this.spinner.show();
        this.uploadService.getDocument(data).subscribe((res) => {
            this.spinner.hide();
            if (!res.URL) {
                this.generateAdmissionForm(true);
            } else {
                Swal.fire({
                    title: 'Please read before you proceed',
                    icon: 'warning',
                    html: `
                    <span style="font-size: medium;">
                    Admission form has already been generated.
                    </span> <br>
                    <span style="font-size: medium;">
                    Would you like to download now or regenerate new one
                    </span>
                    `,
                    showCloseButton: true,
                    showCancelButton: true,
                    focusConfirm: false,
                    confirmButtonText: '<i class="fa fa-download" aria-hidden="true"></i>  Download',
                    cancelButtonText: '<i class="fa fa-refresh" aria-hidden="true"></i> Regenerate',
                    confirmButtonColor: '#3085d6',
                    cancelButtonColor: '#3085d6',
                }).then((result) => {
                    if (result.isConfirmed) {
                        window.open(res.URL, '_blank');
                    } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
                        this.generateAdmissionForm(true);
                    }
                });
            }
        }, (err) => {
            this.generateAdmissionForm(true);
            this.spinner.hide();
        });
    }

    generateAdmissionForm = (reGenerateFlag: boolean) => {
        this.spinner.show();
        this.admissionService.getAdmissionForm({ enquiryId: this.enquiryId, reGenerateFlag }).subscribe(admission => {
            this.spinner.hide();
            window.open(admission.url, "_blank");
        }, (err) => {
            this.spinner.hide();
            this.toast.error(err.error.message);
        });
    }

    private getRouteParams() {
        this.enquiryId = this.activatedRoute.snapshot.queryParams.id;
        if (this.enquiryId != 0) {
            const data: Admission = this.activatedRoute.snapshot.data.admissionData;
            if (!data) {
                this.router.navigateByUrl("/admission");
            } else {
                this.enquiryData = data;
                this.enquiryId = data.enquiryId;
                this.getImage();
            }
        }
    }

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    getImage() {
        if (this.enquiryId != 0) {
            const params = {
                module: 'Enquiries',
                fileName: this.enquiryId
            }
            this.uploadService.getDocument(params).subscribe((data) => {
                if (data.status != 406) {
                    this.defaultImage = data ? data.URL : Images.user;
                } else {
                    this.defaultImage = Images.user;
                }
            }, err => {
                this.defaultImage = Images.user;
            });
        } else {
            this.defaultImage = Images.user;
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
