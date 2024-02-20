import { Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { LookupCategory, Student, StudentBasicInfo } from "models";
import { StudentService, Images } from '@student-core';
import { LookupService, RoleService, UploadService } from "projects/common/src/lib";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { FeeCategoryBoxComponent } from "projects/student/src/app/shared/components/fee-category-box/fee-category-box.component";
import { HouseNameBoxComponent } from "projects/student/src/app/shared/components/house-name-box/house-name-box.component";

@Component({
    templateUrl: "./dashboard.component.html",
    styleUrls: ["dashboard.component.scss"],
})
export class StudentDashboardComponent {
    studentData: StudentBasicInfo;
    leaveRequestData = {
        casual: 0,
        earned: 0,
        sick: 0,
    };

    studentProfileId: number;
    defaultImage: string = Images.user;
   
    feeCategory: string;
    houseName: string;
    categoryModalRef: BsModalRef;
    houseModalRef: BsModalRef;
    image: any;
    
    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private studentService: StudentService,
        private lookupService: LookupService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private uploadService: UploadService
    ) { }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        const data: StudentBasicInfo = this.activatedRoute.snapshot.data.studentData;
        if (!data) {
            this.router.navigateByUrl("/student");
        } else {
            this.studentData = data;
            this.studentProfileId = data.studentProfileId;
            this.getImage();
            this.getFeeCategory();
            this.getHouseName();
        }
    }

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    deleteStudentProfile() {
        const data: Student = new Student();
        data.studentProfile = this.studentData;
        data.isActive = "N";
        this.studentService.update(this.studentProfileId, data).subscribe((result) => {
            if (result) {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.router.navigateByUrl("/student");
            }
        });
    }

    getImage() {
        const params = {
            module: 'Students',
            fileName: this.studentProfileId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            this.image = data ? data.URL : Images.user;
        }, err => {
            this.image = Images.user;
        });
    }

    getFeeCategory() {
        this.studentService.getStudentFeeCategoryMappingByProfileId(this.studentProfileId).subscribe(res => {
            if (res) {
                this.feeCategory = res['feeCategory'];
            }
        }, err => {
            console.log(err);
        });
    }

    getHouseName() {
        this.studentService.getStudentHouseMappingByProfileId(this.studentProfileId).subscribe(res => {
            if (res) {
                this.houseName = res['houseName'];
            }
        }, err => {
            console.log(err);
        });
    }

    editCategory() {
        const initialState = {
            studentProfileId: this.studentProfileId,
            feeCategory: this.feeCategory
        };
        console.log(initialState);
        this.categoryModalRef = this.modalService.show(FeeCategoryBoxComponent, { initialState });
        this.categoryModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getFeeCategory();
            }
        });
    }

    editHouseName() {
        const initialState = {
            studentProfileId: this.studentProfileId,
            houseName: this.houseName
        };
        this.houseModalRef = this.modalService.show(HouseNameBoxComponent, { initialState });
        this.houseModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getHouseName();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
