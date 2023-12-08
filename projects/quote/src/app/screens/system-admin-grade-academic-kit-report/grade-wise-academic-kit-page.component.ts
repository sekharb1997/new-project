import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './grade-wise-academic-kit-page.component.html',
    styleUrls: ['./grade-wise-academic-kit-page.component.scss']
})

export class SystemAdminGradewiseAcademicKitReport implements OnInit {

    academicData: any = [];
    academicYears:any = [];
    schoolCd: any ;
    schoolName: any ;
    academicYear:any;
    schools:any = [];
    @ViewChild('myTable') table: any;

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService) {

    }
    ngOnInit(): void {
        //this.getAcademicKitData();
        //console.log(this.schoolName);
        this.getAcademicYrData();
        this.getDistinctSchoolsForAcademicReport();
    }

    getAcademicYrData() {
        this.spinner.show();
        this.quoteService.getAcademicKitDataForSa().subscribe((response:any) => {
            this.academicYears = response;
            this.academicYear = response.find(e=>e.recordStatus=="CURRENT");
            this.spinner.hide();
            this.schoolChanged();
        }, (error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.academicData = [];
            }
        });
    }

    download() {
            // schoolName = sessionStorage.getItem('school');
            var reportName = "Gradewise Academic Kit Report";
            if(this.schoolName)
            {
                const school = this.schools.filter(sch => this.schoolName == sch.id)[0];
                if(school)
                {
                    reportName = school?.name+" - Kit List";
                }
            }
        this.exportService.exportAsExcelFileUsingTableDOM('academic-kit-table', reportName);

    }

    getDistinctSchoolsForAcademicReport()
    {
        this.quoteService.getDistinctSchoolsForAcademicReport().subscribe((response) => {
           
            this.schools = Object.keys(response).map(key => 
                {
                    const input = {
                       name: response[key],
                       id:key,
                       isVisible: true
                    }
                    return input;
                });
                const key = 'name';
            this.schools = [...new Map(this.schools.map(item =>
                [item[key], item])).values()];
            
        });
    }

    changeAcYr(){
        this.schoolChanged();
    }

    schoolChanged()
    {
        this.schoolName = this.schools.find(e=>e.id == this.schoolCd)?.name;
        this.spinner.show();
        console.log("schoolChanged "+this.schoolName)
        const request = [];
        request[0] = this.schools.find(e=>e.id == this.schoolCd)?.id;
        //this.getAcademicYrData();
        this.quoteService.getAcademicReportForSysAdmin(request,this.academicYear).subscribe((response:any) => {
            this.academicData = response[0]?.academicKitList;
            this.spinner.hide();
        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.academicData = [];
            }
        })
    }

}