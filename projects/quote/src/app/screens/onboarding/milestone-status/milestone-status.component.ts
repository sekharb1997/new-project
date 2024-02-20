import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { LookupCategory } from 'models';
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { QuoteService } from "../../../core";

@Component({
    templateUrl: "./milestone-status.component.html",
    // styleUrls: ["house-name-box.component.scss"],
})
export class MileStoneStatusBoxComponent implements OnInit {
    schoolData: any;
    milestoneStatusForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    milestoneStatuses: any[] = [];
    house: string;
    error: string;
    isEdit: boolean;
    lookupCategory: any = LookupCategory;

    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private quoteService: QuoteService
    ) {
        this.getMilestoneStatus();
    }

    private createForm() {
        this.milestoneStatusForm = this.formBuilder.group({
            milestoneStatus: [this.schoolData?.milestoneStatus, [Validators.required]],
        })
    }

    getMilestoneStatus() {
        this.quoteService.getMilestoneStatus().subscribe(res=> {
            if(res) {
                this.milestoneStatuses = res;
            } else {
                this.milestoneStatuses = [];
            }
        }, err=> {
            this.milestoneStatuses = [];
        });
    }

    ngOnInit() {
        this.createForm();
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    updateMilestoneStatus() {
        if (this.milestoneStatusForm.value['milestoneStatus'] == null || this.milestoneStatusForm.value['milestoneStatus'] == '') {
            this.toastr.error("Please select milestone status");
            return;
        }
        const params = this.schoolData;
        params['milestoneStatus'] = this.milestoneStatusForm.value['milestoneStatus'];
        console.log(params);
        this.spinner.show();
        this.quoteService.updateMileStoneStatus(params).subscribe(res => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            console.log(error);
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }
}
