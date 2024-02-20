import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";
import { SelectionType } from '@swimlane/ngx-datatable';
import Swal from "sweetalert2";
import { AddEditGradeSetupComponent } from "./add-grade-sku-setup/add-grade-sku-setup";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: 'grade-sku-setup',
    templateUrl: './grade-sku-setup.component.html',
    styleUrls: ['./grade-sku-setup.component.scss']
})

export class GradeSKUSetupComponent implements OnInit {
    itemModalRef: BsModalRef;
    classroomId: number;
    SelectionType = SelectionType;
    gradeSKUDetails: any = [];
    loading: boolean = false;
    isSubmitted: boolean;
    selected: any[] =[];
    courseList: any;
    course: any;

    constructor(private modalService: BsModalService,
        private quoteService: QuoteService,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {

    }
    ngOnInit(): void {
            this.getAllGradeSKUDetails();
    }

    getAllGradeSKUDetails() {
        this.loading = true;
        this.quoteService.getAllGradeSKUDetails().subscribe((response) => {
            this.loading = false;
            this.gradeSKUDetails = response;
        }, (error) => {
            this.loading = false;

            this.gradeSKUDetails = [];

        })
    }

    addGradeSKUSetup() {
        const initialState = {
            
        };
        this.itemModalRef = this.modalService.show(AddEditGradeSetupComponent, { initialState, class: "add-restriction-code modal-xl", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {
            this.getAllGradeSKUDetails();
        });
    }

    
    download()
    {
        //this.exportService.exportAsExcelFileUsingTableDOM('restriction_codes_tables', "Restriction Codes Details");
        const data: any[] = this.gradeSKUDetails.map(x => {
            const temp = {
                "SKU": x.SKU,
                "Course Name": x.grade,
            };
            return temp;
        })
        this.exportService.exportAsExcelFile(data, "Grade SKU Details");
    }

    deleteGradeSKUDetails(rowIndex)
    {
        const selected = this.gradeSKUDetails[rowIndex];
        console.log(JSON.stringify(selected))
        this.quoteService.deleteGradeSKUDetails(selected?.id).subscribe((response) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getAllGradeSKUDetails();
        });
    }

    editGradeSKUDetails(rowIndex)
    {
        const selected = this.gradeSKUDetails[rowIndex];
        
        const initialState = {
            input :  selected,
            isEdit : true,
        };
        this.itemModalRef = this.modalService.show(AddEditGradeSetupComponent, { initialState, class: "add-restriction-code modal-xl", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {
            this.getAllGradeSKUDetails();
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
    selectedCourse(course: any) {
        throw new Error("Method not implemented.");
    }
   

    
}