import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { TransportService } from '../../../core';

@Component({
    templateUrl: './auto-assign.component.html',
    styleUrls: ['auto-assign.component.scss']
})

export class AutoAssignComponent implements OnInit
{
    isOverRide: any;
    constructor(
        private transportService: TransportService,
        private spinner: NgxSpinnerService,
        private toaster: ToastrService,) {
        
    }

    ngOnInit() {
        
    }

    saveAutoTrip() {
        this.spinner.show();
        this.transportService.autoAssignTrip(this.isOverRide).subscribe(res => {
            this.spinner.hide();
            this.toaster.success('Auto Assign trip to student mapped successfully');
        }, (error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.toaster.error(error['error'].message);
            } else {
                this.toaster.error('Error while auto assigning trip to student');
            }
        });
    }

}