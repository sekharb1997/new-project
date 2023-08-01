import { Component, Input, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import * as moment from "moment";
import { BsModalRef } from "ngx-bootstrap/modal";
import { NgxCsvParser } from "ngx-csv-parser";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService, UploadService } from "projects/common/src/lib";
import { CalendarService } from "../../core";

@Component({
    selector: "app-import-holiday",
    templateUrl: "./import-holiday.component.html",
    styleUrls: ["import-holiday.component.scss"],
})
export class ImportHolidayComponent {
    @ViewChild("fileImportInput", { static: false }) fileImportInput: any;
    isUpload = true;
    header = false;
    fileName = "";
    csvRecord: any = [];
    uploaded =false;
    
    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private roleService: RoleService,
        private calendarService: CalendarService,
        private uploadService: UploadService,
        private ngxCsvParser: NgxCsvParser,
    ) { }

    ngOnInit() {

    }

    getHolidaysTemplate() {
        const params = {
            module: 'General',
            fileName: 'Templates/HolidayImportTemplate.csv',
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data && data.status !== 406) {
                window.open(data.URL, '_blank');
            } else {
                this.toastr.error('No sample file available');
            }
        }, err => {
            this.toastr.error('Error while downloading sample file');
        });
    }

    fileChangeListener($event: any): void {
        const files = $event.srcElement.files;
        this.fileName = files[0].name;
        console.time("parsing");
        this.ngxCsvParser
            .parse(files[0], { header: this.header, delimiter: "," })
            .pipe()
            .subscribe((result: []) => {
                console.log(result);
                this.csvRecord = result.filter(row => Object.values(row).some(value => value !== ''));
                this.csvRecord.splice(0, 1);
                this.uploaded = true;
            });
    }

    importHolidays() {
        var postData = [];
        for (let i = 0; i < this.csvRecord.length; i++) {
            let obj = {
                "name": this.csvRecord[i][0],
                "description": this.csvRecord[i][1],
                "isHoliday": 'Y',
                "fromDate": this.csvRecord[i][2] ? moment(this.csvRecord[i][2], 'DD-MM-YYYY').format('YYYY-MM-DD') : '',
                "toDate": this.csvRecord[i][3] ? moment(this.csvRecord[i][3], 'DD-MM-YYYY').format('YYYY-MM-DD') : '',
            };
            postData.push(obj);
        }
        this.spinner.show();
        this.calendarService.importHolidays(postData).subscribe(res => {
            this.spinner.hide();
            this.close();
            this.toastr.success('Holidays imported successfully', 'Success');
        }, err => {
            this.spinner.hide();
            this.toastr.error('Error while importing holidays', 'Error');
        })
    }

    close() {
        this.bsModalRef.hide();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
