import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './grade-wise-academic-kit-page.component.html',
    styleUrls: ['./grade-wise-academic-kit-page.component.scss']
})

export class GradewiseAcademicKitReport implements OnInit {

    academicData: any = [];
    academicYears: any = [];
    academicYear:any;
    @ViewChild('myTable') table: any;

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService) {

    }
    ngOnInit(): void {
        this.getAcademicYrData();
    }

    getAcademicYrData() {
        this.spinner.show();
        this.quoteService.getAcademicKitDataForSchool(window.sessionStorage.getItem('orgCode')).subscribe((response:any) => {
            this.academicYears = response;
            this.academicYear = response.find(e=>e.recordStatus=="CURRENT").academicYear;
            this.getAcademicKitData();
            this.spinner.hide();
        }, (error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.academicData = [];
            }
        });
    }

    getAcademicKitData() {
        this.spinner.show();
        this.quoteService.getAcademicKitData(this.academicYear).subscribe((response) => {
            this.academicData = response;
            this.spinner.hide();
        }, (error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.academicData = [];
            }
        });
    }

    changeAcYr(){
        this.getAcademicKitData();
    }

    download() {
            var schoolName = sessionStorage.getItem('school');
            var reportName = "Gradewise Academic Kit Report";
            if(schoolName)
            {
                reportName = schoolName+" - Kit List";
            }
        this.exportService.exportAsExcelFileUsingTableDOM('academic-kit-table', reportName);

    }

}