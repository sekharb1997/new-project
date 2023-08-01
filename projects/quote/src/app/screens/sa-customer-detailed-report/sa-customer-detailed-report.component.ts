import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './sa-customer-detailed-report.component.html',
    styleUrls: ['./sa-customer-detailed-report.component.scss']
})

export class SystemAdminCustomerDetailedReport implements OnInit {

    showSkuWise = false;
    orders:any = [];
    orderData: any = [];
    @ViewChild('myTable') table: any;
    schoolName: any;

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService) {

    }
    ngOnInit(): void {
        this.getOrderedSchoolDetailsInfo();
    }

    download() {
            var schoolName = this.schoolName;
            var reportName = "Order Summary Report";
            if(schoolName)
            {
                reportName = schoolName+" - Order Summary Report";
            }
        this.exportService.exportAsExcelFileUsingTableDOM('academic-kit-table', reportName);

    }

    getOrderedSchoolDetailsInfo()
    {
        this.spinner.show();
        this.quoteService.getOrderedSchoolDetailsInfo().subscribe((response) => {
            this.spinner.hide();
            this.orders = response;
            
        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.orders = [];
            }  
        })
    }

    schoolChanged(event)
    {
        console.log(event);
        this.schoolName = event.value;
        this.quoteService.getCustomerwiseDetailedReport(event?.optionId).subscribe((response) => {
            this.orderData = response;
        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.orderData = [];
            } 
        })

    }

}