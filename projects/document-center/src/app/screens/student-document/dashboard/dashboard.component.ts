import { ChangeDetectorRef, Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { StudentBasicInfo } from "models";
import { SchoolService, Type } from "@school-core";
import { Images } from '@student-core';
import { DocuementsService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { TemplateVariableComponent } from "./template-variable/template-variable.component";
import { ToastrService } from "ngx-toastr";
import { UploadService } from "projects/common/src/lib";

@Component({
    templateUrl: "./dashboard.component.html",
    styleUrls: ["dashboard.component.scss"],
})
export class StudentDashboardComponent {
    studentData: StudentBasicInfo;
    studentProfileId: number;
    defaultImage: string = Images.user;
    documentCategories: any = [];
    category: any;
    documentModalRef: BsModalRef;
    isSubmitted = false;
    url: string = null;

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;
    studentDocument: any;
    isSchool:boolean = false;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private spinner: NgxSpinnerService,
        private documentService: DocuementsService,
        private modalService: BsModalService,
        private toastr: ToastrService,
        private upload: UploadService,
        private cd: ChangeDetectorRef,
        private schoolService: SchoolService,
    ) { }

    ngOnInit() {
        this.getRouteParams();
        this.getDocumentCategories();
        this.getProfileType();
    }

    private getRouteParams() {
        const data: StudentBasicInfo = this.activatedRoute.snapshot.data.studentData;
        if (!data) {
            this.router.navigateByUrl("/student");
        } else {
            this.studentData = data;
            this.studentProfileId = data.studentProfileId;
        }
    }

    categoryChanged() {
        this.url = null;
        this.isSubmitted = false;
        this.studentDocument = undefined;
    }

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    getDocumentCategories() {
        this.documentService.getDocumentCategories().subscribe(res => {
            if (res) {
                this.documentCategories = res;
            }
        });
    }

    generateDocument = (item, reGenerateFlag?: boolean) => {
        this.category = item;
        this.url = null;
        this.isSubmitted = true;
        this.spinner.show();
        const data = {
            module: this.category,
            fileName: this.studentProfileId,
            reGenerateFlag
        };
        this.upload.getDocument(data).subscribe({
            next: (res) => {
                this.spinner.hide();
                if (!res?.URL) {
                    this.getVariables();
                } else {
                    this.studentDocument = res;
                }
            }, error: (err) => {
                this.spinner.hide();
                this.studentDocument = null;
                this.getVariables();
            }
        });
    }

    openDocument = (document: { URL: string; }) => {
        window.open(document.URL, '_blank');
    }

    getVariables = () => {
        this.documentService.getTemplateVariables(this.category).subscribe(res => {
            this.spinner.hide();
            if (res) {
                let initialState;
                const documentData = { studentProfileId: this.studentProfileId, category: this.category, response: res };
                initialState = {
                    documentData: { ...documentData },
                };

                this.documentModalRef = this.modalService.show(TemplateVariableComponent, { initialState, class: "modal-md" });
                this.documentModalRef.content.onClose.subscribe((result: string) => {
                    if (result) {
                        this.url = result;
                    } else {
                        this.url = null;
                    }
                });
            }
        }, err => {
            this.spinner.hide();
            if (err.status == '406') {
                this.documentService.getStudentDocuments(this.studentProfileId, this.category, {}).subscribe(res => {
                    if (res && res['url']) {
                        this.url = res['url'];
                    } else {
                        this.url = null;
                    }
                });
            }
        });
    }

    openCertificate() {
        if (this.url) {
            window.open(this.url, '_blank');
            this.clearFilter();
        }
    }

    downloadNow = () => {
        this.openDocument(this.studentDocument);
        this.clearFilter();
    }

    regenerateNew = () => {
        this.getVariables();
    }

    clearFilter() {
        this.category = null;
        this.studentDocument = undefined;
        this.url = '';
        this.isSubmitted = false;
        this.cd.detectChanges();
      }

      getProfileType() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
        });
    }
}
