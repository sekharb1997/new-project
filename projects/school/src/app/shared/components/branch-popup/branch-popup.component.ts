import { Component, OnInit, ViewChild } from '@angular/core';
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";

import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService, ThemeHelpersService } from "projects/common/src/public-api";
import { Classroom, Course, NewSchools } from "models";
import { SchoolService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";


import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { LookupCategory } from "models";

import { ToastrService } from "ngx-toastr";
import { LookupService, ValidationService } from "projects/common/src/lib";
import { PublicService } from 'projects/public/src/app/public/public.service';


@Component({
  selector: 'app-branch-popup',
  templateUrl: './branch-popup.component.html',
  styleUrls: ['./branch-popup.component.scss']
})
export class BranchPopupComponent implements OnInit {
  classData: NewSchools;
//   newSchool: NewSchools
  onClose: Subject<boolean> = new Subject();
  bsConfig: Partial<BsDatepickerConfig> = {
      ...DefaultDateOption,
  };
  error: string;
  isEdit: boolean;
  defaultCourses: any = [];

  isFormSubmitted: boolean;
  schoolForm: FormGroup;
  lookupCategory: any = LookupCategory;
  instituteData: any[] = [];
  educationBoardData: any[] = [];
  academicYearData: any[] = [];
  isAddress = false;
  isPostalCode = false;

  isEditButton: boolean = true;
  image: string;
  uploadedImage: File;

    constructor(private formBuilder: FormBuilder,
      private bsModalRef: BsModalRef,
      private schoolService: SchoolService,
      private messageService: MessageService,
      public themeHelper: ThemeHelpersService,
      private spinner: NgxSpinnerService,

      private lookupService: LookupService,
      private publicService: PublicService,
     
      private router: Router,
      private toastr: ToastrService
      
      
      ) 
      
      
      {
        this.createForm();
        this.getInstituteType();
        this.getEducationBoard();
        this.getAcademicYear();
      }

  ngOnInit(): void {
    this.setFormData()
   
  }
  private getInstituteType() {
    this.lookupService.lookupDefaultSetUp(LookupCategory.INSTITUTE_TYPE).subscribe(result => {
        if (result) {
            this.instituteData = result;
        }
    })
}

private getEducationBoard() {
    this.lookupService.lookupDefaultSetUp(LookupCategory.EducationBoard).subscribe(result => {
        if (result) {
            this.educationBoardData = result;
        }
    })
}

private getAcademicYear() {
    this.lookupService.lookupDefaultSetUp(LookupCategory.ACADEMIC_YEAR).subscribe(result => {
        if (result) {
            this.academicYearData = result;
        }
    })
}
  

close() {
    this.bsModalRef.hide();
}


createDefaultSetup(schoolCode) {
  this.spinner.show();
  this.publicService.createDefaultSetup(schoolCode).subscribe(x => {
      this.spinner.hide();
  }, err => {
      this.spinner.hide();
  });
}


focusOnLabel(selector) {
  document.getElementById(selector).focus()
}
private createForm() {
  this.schoolForm = this.formBuilder.group({
      instituteName: ["", Validators.required],
      instituteType: ["", Validators.required],
      currentAcademicYear: ["", Validators.required],
      educationBoard: ["", Validators.required],
      email: ["", Validators.required],
      mobile: ["", [Validators.required, ValidationService.phoneNoValidator]],
      adminFirstName: ["", Validators.required],
      adminLastName: ["", Validators.required],
      adminEmail: ["", Validators.required],
      adminMobile: ["", [Validators.required, ValidationService.phoneNoValidator]],
      address: this.formBuilder.group({
          addressLine1: ["", Validators.required],
          city: [""],
          district: [""],
          state: [""],
          postalcode: ["", Validators.required],
      }),
  });
}


saveClose() {
    this.onClose.next(true);
    this.bsModalRef.hide();
}

// save() {
//     this.isFormSubmitted = true;
//     if (this.schoolForm.invalid) {
//         return;
//     }
//     const formValue: any = new Course(this.schoolForm.value);
//     const data: any = this.classData;
//     data.isActive = formValue.isActive ? "Y" : "N";
//     data.courseName = formValue.courseName;
//     data.masterName = formValue.masterName;
//     this.spinner.show();
//     const classroomCall = this.isEdit ? this.schoolService.updateClassroom(data) : this.schoolService.addClassroom(data);
//     classroomCall.subscribe(
//         () => {
//             this.spinner.hide();
//             this.toastr.success('Request has been submitted successfully.','Success');
//             if (this.isEdit) {
//                 console.log('in if');
//                 this.themeHelper.updateListener('update:class', this.classData);
//             }
//         },
//         (error) => {
//             this.spinner.hide();
//             if (error.status === 400) {
//                 this.error = error?.error?.message;
//             }
//         }
//     );
// }

save() {
    this.isFormSubmitted = true;

    if (this.schoolForm.controls['address'].value['addressLine1'] == null || this.schoolForm.controls['address'].value['addressLine1'] == '') {
        this.isAddress = true;
        //return false;
    } else {
        this.isAddress = false;
    }
    if (this.schoolForm.controls['address'].value['postalcode'] == null || this.schoolForm.controls['address'].value['postalcode'] == '') {
        this.isPostalCode = true;
        // return false;
    } else {
        this.isPostalCode = false;
    }


    if (this.schoolForm.controls['currentAcademicYear'].value == null || this.schoolForm.controls['currentAcademicYear'].value == '') {
        return false;
    }

    if (this.isAddress && this.isPostalCode) {
        return true;
    }

    if (this.schoolForm.invalid) {
        return;
    }
    this.spinner.show();
    const formData = this.schoolForm.value;
    this.spinner.hide();
    console.log('in save')
    this.publicService.addSchool(formData).subscribe((x: any) => {
        this.createDefaultSetup(x.schoolCd);
        //this.spinner.hide();
        this.toastr.success('Request has been submitted successfully.','Success');
    }, err => {
        this.spinner.hide();
    });
}

private setFormData() {
    const classData: any = { ...this.classData };
    classData.isActive = classData.isActive === "Y";
    console.log(this.classData)
    // this.schoolForm.patchValue(classData);
    this.schoolForm.controls['schoolName'].patchValue(this.classData)
}

uploadedFile(file: File) {
    this.uploadedImage = file;
}

}





















