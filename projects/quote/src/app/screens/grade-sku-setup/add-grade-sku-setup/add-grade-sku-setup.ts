import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from "../../../core";
import { Subject } from 'rxjs/internal/Subject';
import { ExcelExportService } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    selector: 'add-grade-sku-setup',
    templateUrl: './add-grade-sku-setup.html',
    styleUrls: ['./add-grade-sku-setup.scss']
})
export class AddEditGradeSetupComponent implements OnInit {
    isEdit:boolean;
    courseList:any = [];
    gradeSKUForm: FormGroup;
    isFormSubmitted:boolean;
    onClose: Subject<boolean> = new Subject();
    input:any;

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private quoteService: QuoteService,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService) {
    
    }
    ngOnInit(): void {
        this.getCourses(); 
        this.createForm();  
        console.log('inpt '+JSON.stringify(this.input));
        if(this.isEdit)
        {
            this.setFormData();
        }
    }

    private createForm() {
        this.gradeSKUForm = this.formBuilder.group({
          grade:[null, Validators.required],
          sku: [null, Validators.required],
        });
      }

      private setFormData() {
        
        this.gradeSKUForm.patchValue(this.input);
    }


    getCourses() {
        this.spinner.show();
        this.quoteService.getCourses().subscribe((response) => {
            this.spinner.hide();
            this.courseList = response;
            if(this.courseList)
            {
                this.gradeSKUForm.patchValue({ courseName : this.courseList[0]?.courseName});
            }
            
        }, err => {
            this.spinner.hide();
            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }   

    selectedCourse(event)
    {
        console.log('eve '+JSON.stringify(event))
        this.gradeSKUForm.patchValue({ courseName : event.courseName})
    }

    save()
    {
        this.isFormSubmitted = true;
        const request = this.gradeSKUForm.value;
        console.log('re '+JSON.stringify(request))
        this.quoteService.addGradeSKUDetails(request).subscribe((response) => {
            this.bsModalRef.hide();
            this.onClose.next(true);
        });
    }

    
    close() {
        this.bsModalRef.hide();
    }
}