import { AdmissionService, Images } from '@admission-core';
import { Component, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService } from '@hr-core';
import { Admission, EmployeeBasicInfo, LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { EnquiryDetailService } from 'projects/admission/src/app/core/service/enquiry-details.service';
import { DateUtility, DefaultDateOption, Genders, LookupService, RoleService, UploadService } from 'projects/common/src/lib';
import { Subject, Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdmissionMakePaymentComponent } from '../make-payment/make-payment.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
    templateUrl: "./enquiry-details.component.html",
    styleUrls: ["enquiry-details.component.scss"],
})
export class AdmissionEnquiryDetailsComponent {
    @ViewChild("myFieldSet", { static: true }) myFieldSet;
    enquiryData: Admission;
    profileForm: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    isAdd = true;
    enquiryId: number;
    defaultImage: string = Images.user;
    image: string;
    uploadedImage: File;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
        customTodayClass: 'today-class'
    };
    employee$: Observable<any>;
    employeeLoading = false;
    employeeInput$ = new Subject<string>();
    isEdit: boolean;
    lookupCategory: any = LookupCategory;
    genderData: string[] = Genders;
    classroomId: number;
    courseId: number;
    isDropOut = false;
    employees: any[] = [];
    academicYears: string[] = [];
    transportationFacilities = [{
        displayName: 'Yes',
        value: 'Y'
    }, {
        displayName: 'No',
        value: 'N'
    }];
    campaignAreas: any[] = [];
    leadSources: any[] = [];
    enquiryChannels: any[] = [];
    isEditButton: boolean = true;
    isCourse = false;
    bloodGroups: string[];
    religions: string[];
    nationalities: string[];
    castes: string[];
    enquiryStatuses: string[];
    isAdmittedDate = false;
    isAdmittedSection = false;

    personalData: any = [];
    personalRow1Data: any = [];
    personalRow2Data: any = [];
    admissionData: any = [];
    admissionRow1Data: any = [];
    admissionRow2Data: any = [];
    otherData: any = [];
    otherRow1Data: any = [];
    otherRow2Data: any = [];
    set1 = [1, 2, 3, 4, 5];
    feeModalRef: BsModalRef;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private uploadService: UploadService,
        private toastr: ToastrService,
        private lookupService: LookupService,
        private enquiryDetailService: EnquiryDetailService,
        private employeeService: EmployeeService,
        private admissionService: AdmissionService,
        private roleService: RoleService,
        private modalService: BsModalService) {
        this.createForm();
        this.getEnquiryFormSetting();
    }

    ngOnInit() {
        this.getRouteParams();
        this.loadEmployee();
        this.getAcademicData();
        this.getEnquiryStatuses()
    }

    private createForm() {
        this.profileForm = this.formBuilder.group({
            studentProfileId: [null],
            studentFirstName: ["", [Validators.required]],
            studentLastName: ["", [Validators.required]],
            dateOfBirth: ["", [Validators.required]],
            motherTongue: [""],
            bloodGroup: [null],
            aadharNbr: [""],
            gender: ["", [Validators.required]],
            religion: [null],
            nationality: [null],
            caste: [null],
            subCaste: [null],
            parentAnualIncome: [""],
            enquiryDate: [new Date(), [Validators.required]],
            enquiryStatus: ["New", [Validators.required]],
            nextFollowUpDate: [""],
            campaignArea: [null],
            leadSource: [null],
            channel: [null],
            referredBy: [""],
            academicYear: [null, [Validators.required]],
            transportationFacility: [null],
            boardingType: [null],
            admittedDate: [""],
            previousSchool: [""],
            dropDate: [""],
            dropOutReason: [""],
            assignedTo: [null],
            admittedClass: [""]
        });
    }

    private getEnquiryStatuses() {
        this.lookupService.lookup(LookupCategory.ENQUIRY_STATUS).subscribe((res) => {
            this.enquiryStatuses = res;
        });
    }

    getEnquiryDetailData() {
        this.spinner.show();
        this.enquiryDetailService.getEnquiry(this.enquiryId).subscribe(result => {
            this.spinner.hide();
            this.enquiryData = result;
            this.setFormData();
        });
    }

    private setFormData() {
        const enquiryData: any = { ...this.enquiryData };
        if (enquiryData.dateOfBirth) {
            enquiryData.dateOfBirth = DateUtility.stringToDate(enquiryData.dateOfBirth);
        }
        if (enquiryData.enquiryDate) {
            enquiryData.enquiryDate = DateUtility.stringToDate(enquiryData.enquiryDate);
        }
        if (enquiryData.nextFollowUpDate) {
            enquiryData.nextFollowUpDate = DateUtility.stringToDate(enquiryData.nextFollowUpDate);
        }
        if (enquiryData.admittedDate) {
            enquiryData.admittedDate = DateUtility.stringToDate(enquiryData.admittedDate);
        }
        if (enquiryData.dropDate) {
            enquiryData.dropDate = DateUtility.stringToDate(enquiryData.dropDate);
        }
        // if (enquiryData.admittedClass && enquiryData.admittedClass.courseId) {
        //     this.courseId = enquiryData.admittedClass.courseId;
        // }
        if (enquiryData.classroomId) {
            this.classroomId = enquiryData.classroomId;
        }
        if (enquiryData.enquiryStatus && enquiryData.enquiryStatus == 'Dropped') {
            this.isDropOut = true;
        } else {
            this.isDropOut = false;
        }
        this.getImage();
        this.profileForm.get('enquiryDate').setValue(enquiryData.enquiryDate);
        this.profileForm.get('nextFollowUpDate').setValue(enquiryData.nextFollowUpDate);
        this.profileForm.get('admittedDate').setValue(enquiryData.admittedDate);
        this.profileForm.get('dateOfBirth').setValue(enquiryData.dateOfBirth);
        this.profileForm.get('dropDate').setValue(enquiryData.dropDate);
        enquiryData.admittedClass = enquiryData.admittedClass == null ? {} : enquiryData.admittedClass;
        enquiryData.assignedTo = enquiryData.assignedTo && enquiryData.assignedTo !== '' ? enquiryData.assignedTo : null;
        enquiryData.campaignArea = enquiryData.campaignArea && enquiryData.campaignArea !== '' ? enquiryData.campaignArea : null;
        enquiryData.leadSource = enquiryData.leadSource && enquiryData.leadSource !== '' ? enquiryData.leadSource : null;
        enquiryData.channel = enquiryData.channel && enquiryData.channel !== '' ? enquiryData.channel : null;
        enquiryData.referredBy = enquiryData.referredBy && enquiryData.referredBy !== '' ? enquiryData.referredBy : null;
        this.profileForm.patchValue(enquiryData);
    }

    get admittedClass() {
        return this.profileForm.get('admittedClass') as FormGroup;
    }

    getEnquiryFormSetting() {
        this.personalRow1Data = [];
        this.personalRow2Data = [];
        this.admissionRow1Data = [];
        this.admissionRow2Data = [];
        this.spinner.show();
        this.admissionService.getEnquiryFormSettings().subscribe((result) => {
            this.spinner.hide();
            if (result) {
                if (result && result.length > 0) {
                    result.forEach(item => {
                        if (item.attributeName === 'customizedField1'
                            || item.attributeName === 'customizedField2'
                            || item.attributeName === 'customizedField3'
                            || item.attributeName === 'customizedField4'
                            || item.attributeName === 'customizedField5') {

                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.personalData.push(item);
                            this.personalData = this.personalData.sort((a, b) => a.displayOrder - b.displayOrder);
                            this.profileForm.addControl(item.attributeName, new FormControl(''));
                            if (item.isRequired === 'Y') {
                                this.profileForm.get(item.attributeName).setValidators(Validators.required);
                                this.profileForm.updateValueAndValidity();
                            }
                        }
                        if (item.attributeName === 'customizedField6'
                            || item.attributeName === 'customizedField7'
                            || item.attributeName === 'customizedField8'
                            || item.attributeName === 'customizedField9'
                            || item.attributeName === 'customizedField10') {
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.admissionData.push(item);
                            this.admissionData = this.admissionData.sort((a, b) => a.displayOrder - b.displayOrder);
                            this.profileForm.addControl(item.attributeName, new FormControl(''));
                            if (item.isRequired === 'Y') {
                                this.profileForm.get(item.attributeName).setValidators(Validators.required);
                                this.profileForm.updateValueAndValidity();
                            }
                        }
                        if (item.attributeName === 'customizedField11'
                            || item.attributeName === 'customizedField12'
                            || item.attributeName === 'customizedField13'
                            || item.attributeName === 'customizedField14'
                            || item.attributeName === 'customizedField15') {
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.otherData.push(item);
                            this.otherData = this.otherData.sort((a, b) => a.displayOrder - b.displayOrder);
                            this.profileForm.addControl(item.attributeName, new FormControl(''));
                            if (item.isRequired === 'Y') {
                                this.profileForm.get(item.attributeName).setValidators(Validators.required);
                                this.profileForm.updateValueAndValidity();
                            }
                        }
                    });
                    this.personalData = this.personalData.sort((a, b) => a.displayOrder > b.displayOrder);
                    this.admissionData = this.admissionData.sort((a, b) => a.displayOrder > b.displayOrder);
                    this.otherData = this.otherData.sort((a, b) => a.displayOrder > b.displayOrder);
                    if (this.personalData && this.personalData.length > 0) {
                        for (let [index, item] of this.personalData.entries()) {
                            if (this.personalData.length > 3) {
                                if (index < this.personalData.length / 2) {
                                    this.personalRow1Data.push(item);
                                }
                                if (index >= this.personalData.length / 2) {
                                    this.personalRow2Data.push(item);
                                }
                            } else {
                                this.personalRow1Data.push(item);
                            }
                        }
                    }
                    if (this.admissionData && this.admissionData.length > 0) {
                        for (let [index, item] of this.admissionData.entries()) {
                            if (this.admissionData.length > 3) {
                                if (index < this.admissionData.length / 2) {
                                    console.log('row 1', item)
                                    this.admissionRow1Data.push(item);
                                }
                                if (index >= this.admissionData.length / 2) {
                                    console.log('row 2', item)
                                    this.admissionRow2Data.push(item);
                                }
                            } else {
                                this.admissionRow1Data.push(item);
                            }
                        }
                    }
                    if (this.otherData && this.otherData.length > 0) {
                        for (let [index, item] of this.otherData.entries()) {
                            if (this.otherData.length > 3) {
                                if (index < this.otherData.length / 2) {
                                    this.otherRow1Data.push(item);
                                }
                                if (index >= this.otherData.length / 2) {
                                    this.otherRow2Data.push(item);
                                }
                            } else {
                                this.otherRow1Data.push(item);
                            }
                        }
                    }
                }
            }
        }, (error) => {
            console.log(error);
            this.spinner.hide();
        });
    }

    getImage() {
        const params = {
            module: 'Enquiries',
            fileName: this.enquiryId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, err => {
            this.image = this.defaultImage;
        });
    }

    // courseChangeEvent(item: number) {
    //     this.courseId = item;
    //     this.isCourse = false;
    // }

    sectionChangeEvent(item: number) {
        this.classroomId = item;
    }

    employeeTrackByFn(item: EmployeeBasicInfo) {
        return item?.employeeProfileId;
    }

    enquiryStatusChange(e) {
        if (e == 'Dropped') {
            this.isDropOut = true;
            this.isAdmittedDate = false;
            this.isAdmittedSection = false;
        } else {
            if (e == 'Admitted') {
                if (this.profileForm.value['admittedDate'] == null || this.profileForm.value['admittedDate'] == '') {
                    this.isAdmittedDate = true;
                    return false;
                } else {
                    this.isAdmittedDate = false;
                }
                if (this.classroomId == null) {
                    this.isAdmittedSection = true;
                    return false;
                } else {
                    this.isAdmittedSection = false;
                }
            } else {
                this.isAdmittedDate = false;
                this.isAdmittedSection = false;
            }
            this.isDropOut = false;
            this.profileForm.get('dropDate').setValue('');
            this.profileForm.get('dropOutReason').setValue('');
        }
    }

    onStatusChange(event) {
        if (event.value == 'Admitted') {
            this.openMakePayment();
        }
    }

    openMakePayment() {
        console.log(this.classroomId)
        const initialState = {
            studentProfileId: this.profileForm.value['studentProfileId'],
            // studentFees: this.studentFees,
            selectedAcademicYear: this.profileForm.value['academicYear'],
            classroomId: this.classroomId
        };
        this.feeModalRef = this.modalService.show(AdmissionMakePaymentComponent, { initialState, class: "modal-xl" });
        // this.feeModalRef.content.onClose.subscribe(invoice => {
        //     window.open(invoice, '_blank');
        // });
    }

    cancel() {
        if (this.isEditMode) {
            this.profileForm.disable();
            this.isEditButton = true;
        } else {
            this.router.navigate(['../..', 'list'], { relativeTo: this.activatedRoute });
        }
    }

    private getRouteParams() {
        this.enquiryId = this.activatedRoute.parent.snapshot.queryParams.id;
        if (this.enquiryId != 0) {
            this.isAdd = false;
            this.isEditMode = true;
            this.getEnquiryDetailData();
        } else {
            this.enableDiv();
            this.image = Images.user;
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }

    private upload() {
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('Enquiries', this.enquiryId, '', this.uploadedImage).subscribe(() => {
                if (this.isEditMode) {
                    this.profileForm.disable();
                    this.isEditButton = true;
                } else {
                    this.router.navigate(['../..', 'list'], { relativeTo: this.activatedRoute });
                }
            })
        } else {
            this.cancel();
        }
    }

    private create(enquiry: Admission) {
        // enquiry.admittedClass.courseId = this.courseId;
        enquiry.classroomId = this.classroomId;
        this.enquiryDetailService.addDetail(enquiry).subscribe(x => {
            this.enquiryId = x.enquiryId;
            this.spinner.hide();
            this.upload();
            this.isEditButton = true;
            this.myFieldSet.nativeElement.disabled = true;
            this.toastr.success('Enquiry created successfully');
        }, err => {
            this.spinner.hide();
        });
    }

    private update(enquiry: Admission) {
        // enquiry.admittedClass.courseId = this.courseId;
        enquiry.classroomId = this.classroomId;
        enquiry.enquiryId = this.enquiryId;
        this.enquiryDetailService.updateDetail(enquiry).subscribe(x => {
            const formValue = this.profileForm.value;
            if (x.studentProfileId && (formValue['enquiryStatus'] !== null && formValue['enquiryStatus'] !== '') && formValue['enquiryStatus'] == 'Admitted') {
                Swal.fire({
                    title: '',
                    icon: 'success',
                    html: `Student Successfully Created. <br>
                    <a href="https://student.schooladminportal.com/student/dashboard/${x.studentProfileId}/overview">Click here</a> to view student`,
                    showCloseButton: true,
                    showCancelButton: false,
                    focusConfirm: false,
                })
            }

            this.spinner.hide();
            this.upload();
            this.isEditButton = true;
            this.myFieldSet.nativeElement.disabled = true;
            this.toastr.success('Enquiry updated successfully');
        }, err => {
            this.spinner.hide();
        });
    }

    save() {
        this.isFormSubmitted = true;
        if (this.profileForm.value['admittedClass'] == null || this.profileForm.value['admittedClass'] == '') {
            this.isCourse = true;
            return false;
        } else {
            this.profileForm.value['admittedClass'] = this.profileForm.value['admittedClass'];
            this.isCourse = false;
        }
        if (this.profileForm.invalid) {
            return;
        }
        if (this.profileForm.value['enquiryStatus'] != null && this.profileForm.value['enquiryStatus'] != '' && this.profileForm.value['enquiryStatus'] == 'Admitted') {
            if (this.profileForm.value['admittedDate'] == null || this.profileForm.value['admittedDate'] == '') {
                this.isAdmittedDate = true;
                return false;
            } else {
                this.isAdmittedDate = false;
            }
            if (this.classroomId == null) {
                this.isAdmittedSection = true;
                return false;
            } else {
                this.isAdmittedSection = false;
            }
        }
        if (this.profileForm.value['enquiryStatus'] != null && this.profileForm.value['enquiryStatus'] != '' && this.profileForm.value['enquiryStatus'] == 'Admitted') {
            if (this.classroomId == null) {
                this.toastr.error('Please select admitted section');
                return false;
            }
        }
        this.spinner.show();
        const formData = this.profileForm.value;
        const enquiry: Admission = Object.assign(this.enquiryData || {}, formData);
        if (this.isEditMode) {
            this.update(enquiry);
        } else {
            this.create(enquiry);
        }
    }

    delete() {
        const initialState = {
            enquiryId: this.enquiryId
        };
        this.enquiryDetailService.removeByParams(initialState).subscribe(x => {
            this.router.navigate(['/'], { relativeTo: this.activatedRoute });
        }, err => {
            this.toastr.error('Error while deleting enquiry');
        });
    }

    private loadEmployee() {
        this.spinner.show();
        this.employeeService.getAllEmployees().subscribe((data: any[]) => {
            this.employees = data;
            this.spinner.hide();
        },
            error => {
                this.employees = [];
                this.spinner.hide();
            });
    }

    private getAcademicData() {
        const params = {
            includeFutureYears: true
        };
        this.lookupService.getAcademicYearsWithParam(params).subscribe(
            (result) => {
                this.academicYears = result;
            },
            (error) => {
                this.academicYears = [];
            }
        );
    }

    enableDiv() {
        this.isEditButton = false;
        this.myFieldSet.nativeElement.disabled = false;
        this.profileForm.enable();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
