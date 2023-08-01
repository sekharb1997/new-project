import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from "../../../core";
import { Subject } from 'rxjs/internal/Subject';
import { ExcelExportService } from "projects/common/src/public-api";

@Component({
    selector: 'add-restriction-code',
    templateUrl: './add-restriction-code.html',
    styleUrls: ['./add-restriction-code.scss']
})
export class AddRestrictionCode implements OnInit {
    addRestrictionCodeForm: FormGroup;
    studentdata: any = [];
    selectedStudent: any;
    products: any = [];
    restrictionCode: any;
    isSubmitted: boolean;
    errorMessage: any;
    type: any;
    isEdit: any;
    selected: any;
    onClose: Subject<boolean> = new Subject();

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private quoteService: QuoteService,
        private exportService: ExcelExportService) {
        this.createForm();
    }
    ngOnInit(): void {
        console.log(this.isEdit);
        this.getRestrictedProductList();
        this.isSubmitted = false;
        if(this.isEdit)
        {
            this.getStudentsByClassroomId(this.selected?.classroomId);
            
        }
    }

    private createForm() {
        const edit = this.isEdit;
        console.log('edit '+edit);
        this.addRestrictionCodeForm = this.formBuilder.group({
            classroomId: [{value:null, disabled: this.isEdit ? true : false}, [Validators.required]],
            studentId: [null, Validators.required],
            productSku: [null, Validators.required],
            restrictionCode: [null, Validators.required],
            useAdmissionNumber:[null, [Validators.required]],

        });
    }

    private setFormData()
    {
        const input = {
            classroomId: this.selected?.classroomId,
            studentId: this.selected?.studentProfileId,
            productSku: this.selected?.productSku,
            restrictionCode: this.selected?.restrictionCode,
            useAdmissionNumber:this.selected?.useAdmissionNumber,
        }
        console.log(input);
        this.addRestrictionCodeForm.patchValue(input);

        if(this.isEdit)
        {
            document.getElementById('useAdmissionNumberY').setAttribute("disabled","true");
            document.getElementById('useAdmissionNumberN').setAttribute("disabled","true");
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    classroomChangeEvent(item: number) {
        if(this.type == 'studentwise')
        {
            this.getStudentsByClassroomId(item);
        }
        this.addRestrictionCodeForm.patchValue({ classroomId: item });
    }

    getStudentsByClassroomId(classroomId) {
        this.quoteService.getStudentsByClassroom(classroomId).subscribe((response) => {
            this.studentdata = response;

            this.studentdata.map((data) => {
                data['fullName'] = data['firstName']+" "+data['lastName'];
            })
            console.log(this.studentdata)
            if(this.isEdit)
            {
                this.setFormData();
            }
        });
    }

    studentChanged(event) {

        this.selectedStudent = event;
        this.addRestrictionCodeForm.patchValue({ studentProfileId: event?.studentProfileId });
        this.generateRestrictionCode();
    }

    submit() {
        this.isSubmitted = true;

        const product = this.products.filter(product => product.productSku == this.addRestrictionCodeForm.value['productSku']);
        this.addRestrictionCodeForm.value['productName'] = product[0]?.productName;
        if(this.type == 'studentwise')
        {
            if(this.isEdit)
            {
                this.quoteService.editRestrictionCode(this.addRestrictionCodeForm.value).subscribe((response) => {
                    this.bsModalRef.hide();
                    this.onClose.next(true);
                },(error) => {
                    this.errorMessage =  error?.error?.message;  
                    this.isSubmitted = false;  
                });
            }
            else
            {
                this.quoteService.addRestrictionCode(this.addRestrictionCodeForm.value).subscribe((response) => {
                    this.bsModalRef.hide();
                },(error) => {
                    this.errorMessage =  error?.error?.message;  
                    this.isSubmitted = false;  
                });
            }
        }
        else
        {
            const request ={
                productName : product[0]?.productName,
                productSku : product[0]?.productSku,
                classroomId : this.addRestrictionCodeForm.value['classroomId'],
                
            }
            const useAdmissionNumber = (this.addRestrictionCodeForm.value['useAdmissionNumber'] == 'Y') ?true:false;
            this.quoteService.addRestrictionCodeByClass(request, useAdmissionNumber).subscribe((response) => {
                this.bsModalRef.hide();
            },(error) => {
                this.errorMessage =  error?.error?.message;  
                this.isSubmitted = false;  
            });
        }
    }

    getRestrictedProductList() {
        
        this.quoteService.getRestrictedProductList().subscribe((response) => {
            this.products = response;
        });
    
    }

    productChanged(event) {
        this.addRestrictionCodeForm.patchValue({ productSku: event?.productSku });
        if(this.type == 'studentwise' && !this.isEdit)
        {
            this.generateRestrictionCode();
        }
    }

    generateRestrictionCode() {
        console.log('jv'+JSON.stringify(this.addRestrictionCodeForm.value));

        if(this.addRestrictionCodeForm.value['useAdmissionNumber'])
        {
           const  useAdmissionNumber = (this.addRestrictionCodeForm.value['useAdmissionNumber'] == 'Y') ?true:false;
            this.quoteService.generateRestrictionCode(this.addRestrictionCodeForm.value['studentId'],useAdmissionNumber).subscribe((response) => {
                this.addRestrictionCodeForm.patchValue({ restrictionCode: response });
            });
        }
    }

    changePreference()
    {
        console.log("--> type "+this.type)
        if(this.type == 'studentwise' && !this.isEdit)
        {
            this.generateRestrictionCode();
        }
    }
}