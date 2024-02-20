import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Prefixs, BloodGroups, DateUtility, LookupService, DefaultDateOption } from 'projects/common/src/public-api';
import { Student, LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { StudentService, Images } from '@student-core';
import { DropStudentBoxComponent, ActivateStudentComponent } from '@student-shared';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})

export class StudentProfileComponent implements OnInit {

    studentData: any;
    studentId: number;
    profileForm: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    prefixData: string[] = Prefixs;
    genderData: string[] = ['Male', 'Female'];
    bloodGroupData: string[] = BloodGroups;
    typeData: string[] = [];
    lookupCategory: any = LookupCategory;
    defaultImage: string = Images.user;
    image: string;
    uploadedImage: File;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    dropModalRef: BsModalRef;
    activateModalRef: BsModalRef;
    classroomId: number;
    classOfAdmission: number;
    isClassSection = false;
    showNote = false;
    isDropped = false;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private formBuilder: FormBuilder,
        private studentService: StudentService,
        private lookupService: LookupService,
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private uploadService: UploadService,
        private toastr: ToastrService,
        private roleService: RoleService) {
        this.createForm();
    }

    ngOnInit() {
        this.getTypeData();
        this.getRouteParams();
    }

    private createForm() {
        this.profileForm = this.formBuilder.group({
            studentProfileId: [0],
            firstName: ["", [Validators.required]],
            lastName: ["", [Validators.required]],
            dateOfBirth: ["", [Validators.required]],
            rollNbr: [""],
            aadharNbr: [""],
            gender: ['', [Validators.required]],
            physicallyChallengedInd: [null],
            bloodGroup: [""],
            admissionNumber: [""],
            admittedAcademicYear: [""],
            admissionCategory: [""],
            reserveCategoryInd: [""],
            parentAnnualIncome: [""],
            classOfAdmission: [null],
            dateOfJoining: [""],
            econBackwardInd: [""],
            lateralInd: [null],
            enrollmentId: [""],
            boardingType: [null],
            nationality: [""],
            placeOfBirth: [""],
            religion: [""],
            residentialStatus: [""],
            caste: [""],
            subCaste: [""],
            motherTongue: [""],
            identificationMarks: [""],
            speakingLanguageI: [null],
            speakingLanguageII: [null],
            speakingLanguageIII: [null]
        });
    }

    private getRouteParams() {
        this.activatedRoute.params.subscribe(param => {
            if (param["id"]) {
                this.studentId = parseInt(param["id"], 10);
                this.isEditMode = true;
                this.getStudentProfileData();
            } else {
                this.image = Images.user;
            }
        })
    }

    private getStudentProfileData() {
        this.spinner.show();
        this.studentService.get({ studentProfileId: this.studentId }).subscribe(result => {
            this.spinner.hide();
            this.studentData = result;
            this.showNote = this.studentData?.recordStatus  == "DROPPED";
            this.isDropped = this.studentData?.recordStatus  == "DROPPED";
            this.setFormData();
        })
    }

    private setFormData() {
        const studentData: any = { ...this.studentData };
        if (studentData.dateOfBirth) {
            studentData.dateOfBirth = DateUtility.stringToDate(studentData.dateOfBirth);
        }
        if (studentData.dateOfJoining) {
            studentData.dateOfJoining = DateUtility.stringToDate(studentData.dateOfJoining);
        }
        if (studentData.classroom && studentData.classroom.classroomId) {
            this.classroomId = studentData.classroom.classroomId;
        }
        if (studentData.classroom && studentData.classroom.classroomId) {
            this.classroomId = studentData.classroom.classroomId;
        }
        // if (studentData.classOfAdmission) {
        //     this.classOfAdmission = studentData.classOfAdmission;
        // }
        this.getImage();
        this.profileForm.patchValue(this.studentData);
        this.profileForm.get('dateOfBirth').setValue(studentData.dateOfBirth);
        this.profileForm.get('dateOfJoining').setValue(studentData.dateOfJoining);
    }

    get studentPersonalInfoGroup(): FormGroup {
        return this.profileForm.get('studentPersonalInfo') as FormGroup;
    }

    get studentGeneralInfoGroup(): FormGroup {
        return this.profileForm.get('studentGenealInfo') as FormGroup;
    }

    get studentOtherInfoGroup(): FormGroup {
        return this.profileForm.get('studentOtherInfo') as FormGroup;
    }

    classroomChangeEvent(item: number) {
        this.isClassSection = false;
        this.classroomId = item;
    }

    // courseChangeEvent(item: number) {
    //     this.classOfAdmission = item['text'];
    // }

    cancel() {
        if (this.isEditMode) {
            this.router.navigate(['../..', 'dashboard', this.studentId], { relativeTo: this.activatedRoute });
        } else {
            this.router.navigate(['..', 'list'], { relativeTo: this.activatedRoute });
        }
    }

    getImage() {
        const params = {
            module: 'Students',
            fileName: this.studentId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, err => {
            this.image = Images.user;
        });
    }

    private upload() {
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('Students', this.studentId, null, this.uploadedImage).subscribe(() => {
                // this.studentService.uploadImage(this.studentId, this.uploadedImage).subscribe(() => {
                // this.cancel();
            })
        } else {
            // this.cancel();
        }
    }

    save() {
        this.isFormSubmitted = true;
        if (this.classroomId == null) {
            this.isClassSection = true;
            return false;
        }
        if (this.profileForm.invalid) {
            return;
        }
        this.spinner.show();
        const formData = this.profileForm.value;
        if (this.classroomId) {
            formData['classroom'] = this.classroomId;
        }
        // if (this.classOfAdmission) {
        //     formData['classOfAdmission'] = this.classOfAdmission
        // }
        const student: Student = Object.assign(this.studentData || {}, formData);
        if (this.isEditMode) {
            this.studentService.update(student.studentProfileId, student).subscribe(x => {
                this.spinner.hide();
                this.upload();
                this.toastr.success('Request has been submitted successfully.','Success');
            });
        } else {
            this.studentService.add(student).subscribe(x => {
                this.studentId = x.studentProfileId;
                this.spinner.hide();
                this.upload();
                this.toastr.success('Request has been submitted successfully.','Success');
            });
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }

    private getTypeData() {
        this.lookupService.lookup(LookupCategory.MemberType).subscribe(result => {
            this.typeData = result;
        })
    }

    dropStudent() {
        const initialState = {
            studentProfileId: this.studentId
        };
        this.dropModalRef = this.modalService.show(DropStudentBoxComponent, { initialState });
        this.dropModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.router.navigate(['../..', 'list'], { relativeTo: this.activatedRoute });
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    activateStudent()
    {
        const initialState = {
            studentProfileId: this.studentId
        };
        this.activateModalRef = this.modalService.show(ActivateStudentComponent, { initialState });
        this.activateModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.router.navigate(['../..', 'list'], { relativeTo: this.activatedRoute });
            }
        });
    }
}