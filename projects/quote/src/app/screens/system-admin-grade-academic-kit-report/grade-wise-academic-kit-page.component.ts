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
    schoolName: any ;
    schools:any = [];
    @ViewChild('myTable') table: any;

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService) {

    }
    ngOnInit(): void {
        //this.getAcademicKitData();
        console.log(this.schoolName);
        this.getDistinctSchoolsForAcademicReport();
    }

    getAcademicKitData() {
        this.spinner.show();
        this.quoteService.getAcademicKitData().subscribe((response) => {
            this.academicData = response;
            this.spinner.hide();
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

    schoolChanged()
    {
        this.spinner.show();
        console.log("schoolChanged "+this.schoolName)
        const request = [];
        request[0] = this.schoolName;
        this.quoteService.getAcademicReportForSysAdmin(request).subscribe((response:any) => {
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