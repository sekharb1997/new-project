import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs/internal/Subject";
import { PersonalizedProductsService } from "../../../core";
import Swal from "sweetalert2";

@Component({
    templateUrl:"./edit-student-details.component.html",
    styleUrls:["edit-student-details.component.scss"],
})
export class EditStudentDetails implements OnInit{
    editDetailsForm:FormGroup;
    studentData:any;
    onClose: Subject<boolean> = new Subject();

    constructor(private formBuilder: FormBuilder,
        private bsModalRef : BsModalRef,
        private productService : PersonalizedProductsService)
    {
        
    }
    ngOnInit(): void {
        this.createForm();
    }

    private createForm() {
        this.editDetailsForm = this.formBuilder.group({
            firstName:[this.studentData?.firstName, Validators.required],
            lastName:[this.studentData?.lastName, Validators.required],
            rollNbr:[this.studentData?.rollNbr, Validators.required],
            admissionNumber:[this.studentData?.admissionNumber, Validators.required],
            primaryParentName:[this.studentData?.studentContact?.primaryParentName, Validators.required],
            primaryParentMobile:[this.studentData?.studentContact?.primaryParentMobile, Validators.required],
            addressLine1:[this.studentData?.studentContact?.address?.addressLine1, Validators.required],
            addressLine2:[this.studentData?.studentContact?.address?.addressLine2, Validators.required],
            city:[this.studentData?.studentContact?.address?.city, Validators.required],
            district:[this.studentData?.studentContact?.address?.district, Validators.required],
            state:[this.studentData?.studentContact?.address?.state, Validators.required],
            postalcode:[this.studentData?.studentContact?.address?.postalcode, Validators.required],
            country:[this.studentData?.studentContact?.address?.country, Validators.required],
        });

    }

    save()
    {
        const request =  this.studentData;
        if(!this.studentData?.studentContact)
        {
            request.studentContact = {};
        }
        if(!this.studentData?.studentContact?.address)
        {
            request.studentContact.address = {};
        }
        request['firstName'] = this.editDetailsForm?.value['firstName'];
        request['lastName'] = this.editDetailsForm?.value['lastName'];
        request['fullName'] = request['firstName']+" "+request["lastName"]; 
        request['rollNbr'] = this.editDetailsForm?.value['rollNbr'];
        request['admissionNumber'] = this.editDetailsForm?.value['admissionNumber'];
        
        request.studentContact['primaryParentName'] = this.editDetailsForm?.value['primaryParentName'];
        request.studentContact['primaryParentMobile'] = this.editDetailsForm?.value['primaryParentMobile'];
        request.studentContact.address['addressLine1'] = this.editDetailsForm?.value['addressLine1'];
        request.studentContact.address['addressLine2'] = this.editDetailsForm?.value['addressLine2'];
        request.studentContact.address['city'] = this.editDetailsForm?.value['city'];
        request.studentContact.address['district'] = this.editDetailsForm?.value['district'];
        request.studentContact.address['state'] = this.editDetailsForm?.value['state'];
        request.studentContact.address['postalcode'] = this.editDetailsForm?.value['postalcode'];
        request.studentContact.address['country'] = this.editDetailsForm?.value['country'];
        
        this.productService.updateStudentDetails(request).subscribe((response) => {
                console.log('respomse '+JSON.stringify(response));
                
                Swal.fire({
                    title: 'Details are updated Successfully.',
                    icon: 'success',
                    focusConfirm: true,
                    confirmButtonText: 'Ok',
                    confirmButtonColor: '#3085d6',
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.bsModalRef.hide();
                        this.onClose.next(true);
                    }
                });
        },(error) => {
            this.bsModalRef.hide();
                this.onClose.next(true);
            if (error.status === 406) {
                Swal.fire({
                  title: 'Error!',
                  text: error.message,
                  icon: 'error',
                  allowOutsideClick: true
                });
              }
       
        });
        

    }

    close()
    {
        this.bsModalRef.hide();
    }
    
}