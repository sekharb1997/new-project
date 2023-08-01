import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from "../../core";
import { Subject } from 'rxjs/internal/Subject';

@Component({
    selector: 'add-edit-school-status',
    templateUrl: './add-edit-school-status.html',
    styleUrls: ['./add-edit-school-status.scss']
})
export class AddEditSchoolStatus implements OnInit {
    addSchoolStatus: FormGroup;
    isSubmitted: boolean;
    errorMessage: any;
    selected: any;
    onClose: Subject<boolean> = new Subject();
    schoolStatus:any = ['Pending','Approved','Locked'];

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private quoteService: QuoteService,) {
        this.createForm();
    }
    ngOnInit(): void {
        console.log(this.selected);
        
        this.isSubmitted = false;
        
       this.getSchoolStatus();
    }

    private createForm() {
        this.addSchoolStatus = this.formBuilder.group({
         
            status: ['Pending', Validators.required]

        });
    }

    statusChanged(event)
    {
        console.log('eve '+JSON.stringify(event))
        this.addSchoolStatus.patchValue({status: event});
    }

    close() {
        this.bsModalRef.hide();
    }


    studentChanged(event) {
        this.addSchoolStatus.patchValue({ status: event?.status });
    }

    getSchoolStatus()
    {
           this.quoteService.getSchoolStatus().subscribe((response : any)=> {
            console.log(" resp "+JSON.stringify(response));
            const status = response.schoolStatus;
            this.addSchoolStatus.patchValue({ status : status});
        });
    }

    

    submit() {
        this.isSubmitted = true;
       const request = {
         schoolCode: window.sessionStorage.getItem('orgCode'),
         schoolStatus : this.addSchoolStatus.value['status'],
         schoolName :  window.sessionStorage.getItem('school'),
       }
        this.quoteService.addSchoolStatus(request).subscribe((response : any)=> {
            console.log(" resp "+JSON.stringify(response));
            this.bsModalRef.hide();
            this.onClose.next(true);
        });
    }

}