import { Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { Course, Classroom } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { AddEditMerchantPopupComponent } from "./add-edit-merchant-popup/add-edit-merchant-popup.component";
import { AddEditProductIdPopupComponent } from "./add-edit-product-id-popup/add-edit-product-id-popup.component";
import { FinanceService } from "../../../core/service";
import { Merchant } from "projects/model/Merchant";

@Component({
    templateUrl: "./one-pay-gateway.component.html",
    styleUrls: ["one-pay-gateway.component.scss"],
})
export class OnePayGatewayComponent implements OnInit {
    title: string = "class";
    selectedMerchant: Merchant;
    merchants: Merchant[] = [];
    courseListBack: any[] = [];
    classModalRef: BsModalRef;
    searchClass: string;
    showInactive = false;
    showInActiveSection = false;
    isSchool = false;

    constructor(
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private toastr: ToastrService,
        private financeService: FinanceService,
        private router: Router) {
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'school:type') {
                if (data[1] === false) {
                    this.router.navigate(['/degree-department']);
                } else {

                }
            } else if (data[0] === 'update:class') {
               this.selectedMerchant = data[1];
            }
        });
    }

    ngOnInit() {
        this.getMerchants();
    }

    getMerchants() {
        this.spinner.show();
        this.financeService.getAllOnepayConfig().subscribe((response: Merchant[]) => {
            this.spinner.hide();
            this.merchants = response;
        }, err => {
            this.spinner.hide();
            this.merchants = [];
        });
    }

    getProductConfigById() {
        if (this.selectedMerchant) {
            this.spinner.show();
        this.financeService.getProductConfigById(this.selectedMerchant.merchantId).subscribe((response: any[]) => {
            this.spinner.hide();
            this.selectedMerchant.productIdList = response
        }, err => {
            this.spinner.hide();
            this.merchants = [];
        });
        }
    }

    private addEditMerchant(initialState) {
        this.classModalRef = this.modalService.show(AddEditMerchantPopupComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getMerchants();
                setTimeout(()=> {
                    // this.getSections(this.selectedCourse);
                }, 300);
            }
        });
    }

    private addEditProductId(initialState) {
        this.classModalRef = this.modalService.show(AddEditProductIdPopupComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getMerchants();
                setTimeout(()=> {
                    // this.getSections(this.selectedCourse);
                }, 300);
            }
        });
    }

    private addEditFeeHead(initialState) {
        this.classModalRef = this.modalService.show(AddEditProductIdPopupComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getMerchants();
                setTimeout(()=> {
                    // this.getSections(this.selectedCourse);
                }, 300);
            }
        });
    }
    

    addMerchant() {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditMerchant(initialState);
    }

    addProductId() {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditProductId(initialState);
    }

    addFeeHead() {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditFeeHead(initialState);
    }

    editMerchant(id) {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditMerchant(initialState);
    }

    editProductId(id) {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditProductId(initialState);
    }

    editFeeHead(id) {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        // this.initialClassModal(initialState);
        this.addEditFeeHead(initialState);
    }

    onMerchantClick(data) {
        this.selectedMerchant = data;
        // this.selectedMerchant.productIdList = [{
        //     productId: 323243
        // }, {
        //     productId: 8776767
        // }, {
        //     productId: 654645645
        // }];
        this.getProductConfigById();
    }

    onProductIdClick(data) {
        this.selectedMerchant.selectedProductId = data;
        this.selectedMerchant.selectedProductId.feeHeads = [{
            feeHeadId: 545455
        }, {
            feeHeadId: 656757
        }]
    }

    getProductIds(merchant) {

    }

    editMerchantFromList(merchant) {

    }

    searchSelectionEvent() {
        if (this.searchClass && this.searchClass !== "") {
            this.merchants = this.courseListBack.filter((x) =>
                x.courseName.toLocaleLowerCase().match(this.searchClass.toLocaleLowerCase())
            );
        } else {
            this.merchants = [...this.courseListBack];
        }

        this.selectedMerchant = null;
    }

    // addeditSection(data?: Classroom) {
    //     const initialState = {
    //         classData: { ...this.selectedCourse, isSchool: this.isSchool },
    //         sectionData: { ...data },
    //         isSchool: this.isSchool
    //     };
    //     console.log(initialState);
    //     this.classModalRef = this.modalService.show(AddEditSectionComponent, { initialState });
    //     this.classModalRef.content.onClose.subscribe((result) => {
    //         if (result) {
    //             this.spinner.show();
    //             this.getSections(this.selectedCourse);
    //         }
    //     });
    // }

    deleteProductId(modal: any, data: any) {
        this.spinner.show();
        // this.schoolService.deleteClassroom(data.courseId).subscribe((deleteRes) => {
        //     modal.fire();
        //     this.spinner.hide();
        //     this.getCourses();
        // }, error => {
        //     this.spinner.hide();
        //     if (error.status === 400) {
        //         this.toastr.error(error['error'].message, 'Error');
        //     }
        // });
    }

    deleteMerchantFromList(modal: any, data: any) {
        this.spinner.show();
        // this.schoolService.deleteSection(data.classroomId).subscribe((deleteRes) => {
        //     modal.fire();
        //     this.spinner.hide();
        //     this.getSections(this.selectedCourse);
        // }, error => {
        //     this.spinner.hide();
        //     if (error.status === 400) {
        //         this.toastr.error(error['error'].message, 'Error');
        //     }
        // });
    }

    merchantDrop(event: CdkDragDrop<string[]>) {
        // const data: Course = { ...this.merchants[event.previousIndex] };
        // const dataCurrent: Course = { ...this.merchants[event.currentIndex] };
        // this.schoolService.changeCourseOrder(data.courseId, data.displayOrder, dataCurrent.displayOrder).subscribe((res) => {
        //     console.log(res);
        // });
        moveItemInArray(this.merchants, event.previousIndex, event.currentIndex);
    }

    productIdDrop(event: CdkDragDrop<string[]>) {
        // const data: Classroom = { ...this.selectedMerchant.classroomsList[event.previousIndex] };
        // this.schoolService.changeSectionOrder(data.courseId, data.classroomId, event.previousIndex + 1, event.currentIndex + 1).subscribe((res) => {
        //     console.log(res);
        // });
        // moveItemInArray(this.selectedMerchant.classroomsList, event.previousIndex, event.currentIndex);
    }

    getSections(course: Course) {
        // this.selectedMerchant = course;
        this.spinner.show();
        // this.schoolService.getSection(this.showInActiveSection, this.selectedMerchant?.courseId).subscribe((response) => {
        //     this.spinner.hide();
        //     this.selectedCourse.classroomsList = [...response];
        // }, error => {
        //     this.spinner.hide();
        //     if (error.status == 406) {
        //         this.selectedCourse.classroomsList = [];
        //     }
        // });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
