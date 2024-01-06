import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Catergory, QuoteService } from '../../core';
import { NgxSpinnerService } from "ngx-spinner";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddItemSidebar } from '../add-item-sidebar/add-item-sidebar.component';
import { AddMorePreferences } from '../add-more/add-more.component';
import Swal from "sweetalert2";
import { CopyTextbookQuotation } from '../copy-text-book-quotations/copy-text-book-quotations.component';
import { CopyNotebookQuotation } from '../copy-notebook-quotations/copy-notebook-quotations.component';
import { CopyStationeryQuotation } from '../copy-stationery-quotations/copy-stationery-quotations.component';
import { RoleService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './quotation-page.component.html',
    styleUrls: ['./quotation-page.component.scss']
})

export class QuatationPageComponent implements OnInit {
    courseList: any = [];
    subjectList: any = [];
    course: any = {};
    textBooks: any = [];
    productType: any = 'Textbooks';
    selectedProductColor: any;
    schoolStatus: string = 'Pending';
    colors = ["#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
        "#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
    ];
    itemModalRef: BsModalRef;
    noteBookRulingPreferences: any = [];
    noteBookBrands: any;
    noteBookPagesCount: any;
    noteBookPageSize: any;
    noteBooks: any;
    stationeryItemsPreferences: any;
    stationeryItems: any;
    savings: any = 0;
    totalPrice: any = 0;
    selectedSubjectId: any;
    subjectPreferences: any;
    courseStrength: number = 0;

    constructor(
        private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private roleService: RoleService,
    ) {

    }


    ngOnInit(): void {
        this.getCourses();
        this.getSchoolStatus();

    }

    get checkAddBtnAccess(){
        if(this.schoolStatus.toLowerCase() === "approved"){
            return this.securityRights('SA_ADD_QUOTES_PRIVILAGE');
        }

        if(this.schoolStatus.toLowerCase() === "locked"){
            return this.securityRights('SA_ADD_QUOTES_SUPER_PRIVILAGE');
        }

        return true;
    }

    get checkEditBtnAccess(){
        if(this.schoolStatus.toLowerCase() === "approved"){
            return this.securityRights('SA_ADD_QUOTES_PRIVILAGE');
        }

        if(this.schoolStatus.toLowerCase() === "locked"){
            return this.securityRights('SA_ADD_QUOTES_SUPER_PRIVILAGE');
        }

        return true;
    }

    get checkDeleteBtnAccess(){
        if(this.schoolStatus.toLowerCase() === "approved"){
            return this.securityRights('SA_ADD_QUOTES_PRIVILAGE');
        }

        if(this.schoolStatus.toLowerCase() === "locked"){
            return this.securityRights('SA_ADD_QUOTES_SUPER_PRIVILAGE');
        }

        return true;
    }

    getCourseStrength(courseId) {
        this.quoteService.getCourseStrengthByCourseId(courseId).subscribe((response: any) => {
            if (response?.courseStrength) {
                this.courseStrength = response?.courseStrength;
            }
            else {
                this.courseStrength = 0;
            }
        }, (error) => {
            this.courseStrength = 0;
        });
    }

    getCourses() {
        this.spinner.show();
        this.quoteService.getCourses().subscribe((response) => {
            this.spinner.hide();
            this.courseList = response;

            if (this.courseList) {
                this.course = this.courseList[0];
                this.selectedCourse(this.course);
            }

        }, err => {
            this.spinner.hide();
            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }

    selectedCourse(item) {
        this.subjectPreferences = [];
        this.productType = 'Textbooks';
        this.getAllTextbookQuotations(item.courseId);
        this.getCourseStrength(item.courseId);

        this.course = item;
        this.quoteService.getPreferencesByCategory(item?.courseName).subscribe((response) => {
            this.subjectPreferences = response;
        }, (error) => {
            if (error.status == 406) {
                this.getSubjects(item?.classroomsList[0].classroomId, item.courseName);
            }
        });

        this.savingPerStudent();
        this.kitPrice();
    }

    getSubjects(classroomId, courseName) {
        const request = [];
        this.quoteService.getSubjects(classroomId).subscribe((response) => {
            this.subjectList = response;

            this.subjectList.forEach(subject => {
                const input = {
                    preferenceId: subject.subjectId,
                    preferenceName: subject.subjectName,
                }
                request.push(input);
            });
            this.quoteService.addPreferences(request, courseName).subscribe((response) => {
                this.subjectPreferences = response;
            });



        }, err => {
            if (err.status === 406) {
                this.subjectList = [];
            }
        });
    }

    addItems(item) {

        this.selectedSubjectId = item?.subjectId;
        const initialState =
        {
            selectedCourse: this.course,
            productType: this.productType,
        };
        if ("Textbooks" == this.productType) {
            initialState['subjectsList'] = this.subjectPreferences;
            initialState['selectedSubjectId'] = item?.preferenceId;
        }
        if ("Notebooks" == this.productType) {
            initialState['notebookType'] = item.preferenceName;
        }
        if ("Stationery" == this.productType) {
            initialState['stationeryItemType'] = item.preferenceName;
        }
        
        this.itemModalRef = this.modalService.show(AddItemSidebar, { initialState, class: "add-items modal-sm", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {

            this.savingPerStudent();
            this.kitPrice();
            if (result) {
                if (this.productType === 'Textbooks') {
                    this.getAllTextbookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Notebooks') {
                    this.getAllNotebookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Stationery') {
                    this.getAllStationeryQuotations(this.course?.courseId)
                }
            }
        });
    }

    addMore() {
        const initialState = {
            productType: this.productType,
            courseName: this.course.courseName,
        };
        this.itemModalRef = this.modalService.show(AddMorePreferences, { initialState, class: "add-more modal-lg", backdrop: "static" });

        this.itemModalRef.content.onClose.subscribe((result) => {
            if (this.productType === 'Textbooks') {

                this.getSubjectPreferences();

            }
            if (this.productType === 'Notebooks') {

                setTimeout(() => this.getNoteBookRulingPreferences(), 1000);
                //this.getNoteBookRulingPreferences();

            }
            if (this.productType === 'Stationery') {

                setTimeout(() => this.getStioneryItemPreferences(), 1000);
                //this.getStioneryItemPreferences();
            }
        });
    }

    getAllTextbookQuotations(courseId) {
        this.quoteService.getAllTextbookQuotations(courseId).subscribe((response) => {

            this.textBooks = response;
        },
            (error) => {
                if (error.status === 406) {
                    this.textBooks = [];
                }
            });
    }

    getAllNotebookQuotations(courseId) {
        this.quoteService.getAllNotebookQuotations(courseId).subscribe((response) => {

            this.noteBooks = response;
        },
            (error) => {
                if (error.status === 406) {
                    this.noteBooks = [];
                }
            });
    }


    getAllStationeryQuotations(courseId) {
        this.quoteService.getAllStationeryQuotations(courseId).subscribe((response) => {

            this.stationeryItems = response;
        },
            (error) => {
                if (error.status === 406) {
                    this.stationeryItems = [];
                }
            });
    }

    productTypeSelected(productType) {

        this.productType = productType;
        if (this.productType === 'Textbooks') {
            //document.getElementById('textBook').style.background = '#FFFFFF';
        }
        if (this.productType === 'Notebooks') {
            this.getNoteBookRulingPreferences();
            this.getAllNotebookQuotations(this.course?.courseId);
        }
        if (this.productType === 'Stationery') {
            this.getStioneryItemPreferences();
            this.getAllStationeryQuotations(this.course?.courseId);
        }
    }

    getSubjectPreferences() {
        this.quoteService.getPreferencesByCategory(this.course?.courseName).subscribe((response) => {

            const res = response;
            this.subjectPreferences = response;
        }, (error) => {
            if (error.status == 406) {
                this.subjectPreferences = {};
            }
        });
    }


    getNoteBookRulingPreferences() {
        this.quoteService.getPreferencesByCategory(Catergory.NotebookType).subscribe((response) => {


            this.noteBookRulingPreferences = response;
        }, (error) => {
            if (error.status == 406) {
                this.noteBookRulingPreferences = {};
            }
        });
    }

    getNoteBookBrands() {
        this.quoteService.getPreferencesByCategory(Catergory.Notebook_Brand).subscribe((response) => {
            this.noteBookBrands = response;
        },
            (error) => {
                if (error.status == 406) {
                    this.noteBookBrands = {};
                }
            });
    }

    getStioneryItemPreferences() {
        this.quoteService.getPreferencesByCategory('StationeryItem').subscribe((response) => {

            const res = response;
            this.stationeryItemsPreferences = response;
        },
            (error) => {
                if (error.status == 406) {
                    this.stationeryItemsPreferences = [];
                }
            });
    }

    savingPerStudent() {
        this.quoteService.savingsPerStudent(this.course?.courseId).subscribe((response) => {
            this.savings = response;
        })
    }

    kitPrice() {
        this.quoteService.kitPrice(this.course?.courseId).subscribe((response) => {
            this.totalPrice = response;
        })
    }

    deleteQuotation(productType, item) {


        if (productType == 'Textbooks') {
            this.quoteService.deleteTextbookQuotation(item).subscribe((response) => {
                this.getAllTextbookQuotations(this.course?.courseId);
                this.savingPerStudent();
                this.kitPrice();
            });
        }
        if (productType == 'Notebooks') {
            this.quoteService.deleteNotebookQuotation(item).subscribe((response) => {
                this.getAllNotebookQuotations(this.course?.courseId);
                this.savingPerStudent();
                this.kitPrice();
            });
        }
        if (productType == 'Stationery') {
            this.quoteService.deleteStationeryQuotation(item).subscribe((response) => {
                this.getAllStationeryQuotations(this.course?.courseId);
                this.savingPerStudent();
                this.kitPrice();
            });
        }
    }

    editQuotation(productType, item) {



        const selectedCourse = {
            courseId: item.courseId,
            courseName: item.courseName,
        }

        const initialState = {
            selectedSubjectId: item?.subjectId,
            productType: this.productType,
            selectedItem: item,
            selectedCourse: selectedCourse,
            isEditMode: true,
        };

        this.itemModalRef = this.modalService.show(AddItemSidebar, { initialState, class: "add-items modal-sm", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {

            if (result) {
                this.savingPerStudent();
                this.kitPrice();
                if (this.productType === 'Textbooks') {
                    this.getAllTextbookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Notebooks') {
                    this.getAllNotebookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Stationery') {
                    this.getAllStationeryQuotations(this.course?.courseId)
                }
            }
        });
    }

    copyQuotation(productType, item) {


        if (productType == "Textbooks") {
            const initialState = {
                publisher: item.publisherName,
                subjectName: item.subjectName,
                courseName: item.courseName,
            }
            this.itemModalRef = this.modalService.show(CopyTextbookQuotation, { initialState, class: "copy-textbook modal-xl", backdrop: "static" });
        }
        if (productType == "Notebooks") {
            const initialState = {
                item: item,
            }
            this.itemModalRef = this.modalService.show(CopyNotebookQuotation, { initialState, class: "copy-notebook modal-xl", backdrop: "static" });
        }
        if (productType == "Stationery") {
            const initialState = {
                item: item,
            }
            this.itemModalRef = this.modalService.show(CopyStationeryQuotation, { initialState, class: "copy-stationery modal-xl", backdrop: "static" });
        }
        this.itemModalRef.content.onClose.subscribe((result) => {

            if (result) {
                this.savingPerStudent();
                this.kitPrice();
                if (this.productType === 'Textbooks') {
                    this.getAllTextbookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Notebooks') {
                    this.getAllNotebookQuotations(this.course?.courseId)
                }
                if (this.productType === 'Stationery') {
                    this.getAllStationeryQuotations(this.course?.courseId)
                }
            }
        });

    }

    resync() {
        this.spinner.show();
        this.quoteService.resync().subscribe((response) => {
            this.spinner.hide();
            Swal.fire({
                title: 'Success',
                text: 'Resync is successful',
                icon: 'success',
                showCancelButton: false,
                confirmButtonText: 'Ok',
                confirmButtonColor: '#5B50FF',
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.reload();
                }
            });
        }, (error) => {
            this.spinner.hide();
            Swal.fire({
                title: 'Error!',
                text: 'Resync is not successful. Please try later',
                icon: 'error',
                showCancelButton: false,
                allowOutsideClick: false
            });
        });
    }

    handleImageSrc(i) {

        const temp = this.textBooks[i];

        temp['publisherIconUrl'] = 'https://akshar-public-bucket.s3.ap-south-1.amazonaws.com/logo/Akshar+Logo.png';

    }

    getSchoolStatus()
    {
           this.quoteService.getSchoolStatus().subscribe((response : any)=> {
            console.log(" resp "+JSON.stringify(response));
            this.schoolStatus = response.schoolStatus;
         
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
      }
}
