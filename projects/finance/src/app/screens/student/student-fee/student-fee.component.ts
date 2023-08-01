import { Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { LookupCategory, Student, StudentBasicInfo } from "models";
import { Images } from '@student-core';
import { SchoolService, Type } from "@school-core";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditFeeComponent } from './add-edit-fee/add-edit-fee.component';
import { FeeDetailsComponent } from './fee-details/fee-details.component';
import { LookupService, RoleService, UploadService } from "projects/common/src/lib";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { FeeCategoryMappingService } from "../../../core/service/fee-category-mapping.service";
import { FeeCategoryBoxComponent, HouseNameBoxComponent } from "../../../shared/components";
import { FinanceService } from "../../../core/service";

@Component({
    templateUrl: "./student-fee.component.html",
    styleUrls: ["student-fee.component.scss"],
})
export class StudentFeeComponent {
    studentData: StudentBasicInfo;
    studentProfileId: number;
    defaultImage: string = Images.user;
    feeModalRef: BsModalRef;
    private routedComponent: FeeDetailsComponent;
    feeCategory: string;
    houseName: string;
    categoryModalRef: BsModalRef;
    houseModalRef: BsModalRef;
    image: any;
    classroomId: any;
    isSchool:boolean = false;

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private modalService: BsModalService,
        private lookupService: LookupService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private feeCategoryMappingService: FeeCategoryMappingService,
        private financeService: FinanceService,
        private roleService: RoleService,
        private uploadService: UploadService,
        private schoolService: SchoolService,
    ) { }

    ngOnInit() {
        this.getRouteParams();
        this.getProfileType();        
    }

    private getRouteParams() {
        const data: Student = this.activatedRoute.snapshot.data.studentData;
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

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    addStudentFee() {
        const initialState = {
            studentProfileId: this.studentProfileId,
            classroomId: this.studentData?.classroom?.classroomId
        };
        this.feeModalRef = this.modalService.show(AddEditFeeComponent, { initialState, class: "modal-lg" });
        this.feeModalRef.content.onClose.subscribe(result => {
            this.routedComponent.getStudentOutstandingFees();
        });
    }

    onActivate(componentRef: FeeDetailsComponent) {
        this.routedComponent = componentRef;
    }

    getFeeCategory() {
        this.feeCategoryMappingService.getStudentFeeCategoryMappingByProfileId(this.studentProfileId).subscribe(res => {
            if (res) {
                this.feeCategory = res['feeCategory'];
            }
        }, err => {
            console.log(err);
        });
    }

    getHouseName() {
        this.financeService.getStudentHouseMappingByProfileId(this.studentProfileId).subscribe(res => {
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

    getProfileType() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
        });
    }
}
