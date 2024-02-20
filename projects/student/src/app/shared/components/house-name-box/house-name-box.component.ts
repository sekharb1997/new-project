import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { LookupCategory } from 'models';
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { StudentService } from "../../../core/service";

@Component({
    templateUrl: "./house-name-box.component.html",
    styleUrls: ["house-name-box.component.scss"],
})
export class HouseNameBoxComponent implements OnInit {
    houseName: string;
    houseNameForm: FormGroup;
    studentProfileId: number;
    onClose: Subject<boolean> = new Subject();
    houseNames: any[] = [];
    house: string;
    error: string;
    isEdit: boolean;
    lookupCategory: any = LookupCategory;

    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private studentService: StudentService
    ) {
    }

    private createForm() {
        this.houseNameForm = this.formBuilder.group({
            house: [this.houseName, [Validators.required]],
        })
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

    updateHouseName() {
        if (this.houseNameForm.value['house'] == null || this.houseNameForm.value['house'] == '') {
            this.toastr.error("Please select house name");
            return;
        }
        const params = [{
            studentProfile: {
                studentProfileId: this.studentProfileId
            },
            houseName: this.houseNameForm.value['house']
        }];
        this.spinner.show();
        this.studentService.updateStudentHouseMapping(params).subscribe(res => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            console.log(error);
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }
}
