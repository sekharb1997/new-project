import { ChangeDetectorRef, Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { Admission } from "models";
import { AdmissionService, Images } from '@admission-core';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { NgxSpinnerService } from "ngx-spinner";
import Swal from "sweetalert2";
import { ToastrService } from "ngx-toastr";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { MileStoneStatusBoxComponent } from "../milestone-status/milestone-status.component";
import { QuoteService } from "../../../core";
import { AddEditOnBoardingComponent } from "../add-edit/add-edit.component";
import { StudentService } from "@student-core";

@Component({
    templateUrl: "./dashboard.component.html",
    styleUrls: ["dashboard.component.scss"],
})
export class OnBoardingDashboardComponent {
    schoolData: any;
    schoolCd: number;
    defaultImage: string = Images.user;
    modalRef: BsModalRef;
    milestoneStatuses: any = [];
    protendTasks: any = [];
    schoolTasks: any = [];
    milestoneOrder: any;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private uploadService: UploadService,
        private roleService: RoleService,
        private cd: ChangeDetectorRef,
        private spinner: NgxSpinnerService,
        private toast: ToastrService,
        private modalService: BsModalService,
        private quoteService: QuoteService,
        private studentService : StudentService,
    ) {
        this.getMilestoneStatus();
    }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        this.schoolCd = this.activatedRoute.snapshot.queryParams.id;
        if (this.schoolCd != 0) {
            const data: any = this.activatedRoute.snapshot.data.schoolData;
            if (!data) {
                this.router.navigateByUrl("/onboarding");
            } else {
                this.schoolData = data;
                this.schoolCd = data.schoolCd;
                this.getProtendTasks();
                this.getSchoolTasks();
                this.getImage();
            }
        }
    }

    getImage() {
        if (this.schoolData.schoolId != 0) {
            const params = {
                module: 'School',
                fileName: this.schoolData.schoolId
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

    addEditOnBoarding() {
        let initialState = {
            onBoardingData: this.schoolData
        };
        this.modalRef = this.modalService.show(AddEditOnBoardingComponent, { initialState, class: "modal-lg" });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                // this.submit();
            }
        });
    }

    getMilestoneStatus() {
        this.quoteService.getMilestoneStatus().subscribe(res => {
            if (res) {
                this.milestoneStatuses = res;
                if (this.milestoneStatuses && this.milestoneStatuses.length > 0) {
                    let i = 0;
                    this.milestoneStatuses.forEach(ele => {
                        ele['order'] = i + 1;
                        if(ele.status == this.schoolData?.milestoneStatus) {
                            this.milestoneOrder = ele['order'];
                        }
                        i++;
                    })
                }
                this.cd.detectChanges();
                console.log(this.milestoneStatuses)
            } else {
                this.milestoneStatuses = [];
            }
        }, err => {
            this.milestoneStatuses = [];
        });
    }

    editMileStoneStatus() {
        const initialState = {
            schoolData: this.schoolData
        };
        this.modalRef = this.modalService.show(MileStoneStatusBoxComponent, { initialState });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSchoolInfo();
                this.getMilestoneStatus();
                this.getProtendTasks();
                this.getSchoolTasks();
            }
        });
    }

    getSchoolInfo()
    {
        this.quoteService.basicInfo(this.schoolCd).subscribe(res => {
            this.schoolData =res;
        })
    }
    getProtendTasks() {
        this.quoteService.getProtendTasks(this.schoolCd).subscribe(res => {
            if (res) {
                this.protendTasks = res;
            } else {
                this.protendTasks = [];
            }
        }, err => {
            this.protendTasks = [];
        })
    }

    getSchoolTasks() {
        this.quoteService.getSchoolTasks(this.schoolCd).subscribe(res => {
            if (res) {
                this.schoolTasks = res;
            } else {
                this.schoolTasks = [];
            }
        }, err => {
            this.schoolTasks = [];
        })
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    generateDocument()
    {
        console.log('generate document')
        this.quoteService.generateDocument(this.schoolCd).subscribe((res) => {
            
            console.log('URL '+res);
            window.open(res.toString(),'_blank');
        })
    }

    syncWithMagento()
    {
        this.studentService.syncDataWithMagento(this.schoolData?.schoolCd).subscribe((res) => {
                this.toast.success("Student Data Sync with Magento is Successful");
        }, (error) => {
            this.toast.error(error.error.message);
        });
    }
}
