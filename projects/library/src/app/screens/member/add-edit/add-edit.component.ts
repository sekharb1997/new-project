import { Component, OnInit } from '@angular/core';
import { MemberService, Images } from '@library-core';
import { Member, LookupCategory } from 'models';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ValidationService, LookupService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})

export class MemberAddEditComponent implements OnInit {

    memberData: Member;
    memberId: number;
    frmMember: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    genderData: string[] = ['Male', 'Female'];
    typeData: string[] = [];
    lookupCategory: any = LookupCategory;
    image: string;
    uploadedImage: File;

    constructor(private activatedRoute: ActivatedRoute, private router: Router, private formBuilder: FormBuilder,
        private memberService: MemberService, private lookupService: LookupService) {
        this.createForm();
    }

    ngOnInit() {
        this.getTypeData();
        this.getRouteParams();
    }

    private createForm() {
        this.frmMember = this.formBuilder.group({
            memberBasicInfo: this.formBuilder.group({
                firstName: ['', [Validators.required]],
                lastName: ['', [Validators.required]],
                degree: [null],
                className: [null, [Validators.required]],
                section: [null, [Validators.required]],
                department: [null],
                designation: [null],
                membershipId: ['', [Validators.required]]
            }),
            contactDetail: this.formBuilder.group({
                mobile: ['', [Validators.required, ValidationService.phoneNoValidator]],
                email: ['', [Validators.required, ValidationService.emailValidator]],
                addrLine1: [''],
                addrLine2: [''],
                city: [''],
                district: [''],
                state: [''],
                pinCode: ['', [ValidationService.zipcodeValidator]],
            }),
            type: [null, [Validators.required]],
            gender: ['Male', [Validators.required]],
        });
    }

    private getRouteParams() {
        this.activatedRoute.params.subscribe(param => {
            if (param["id"]) {
                this.memberId = parseInt(param["id"], 10);
                this.isEditMode = true;
                this.getMemberData();
                this.getImage();
            } else {
                this.image = Images.user;
            }
        })
    }

    private getMemberData() {
        this.memberService.getById(this.memberId).subscribe(result => {
            this.memberData = result;
            this.setFormData();
        })
    }

    private setFormData() {
        this.frmMember.patchValue(this.memberData);
    }

    get memberBasicInfoGroup(): FormGroup {
        return this.frmMember.get('memberBasicInfo') as FormGroup;
    }

    get contactDetailGroup(): FormGroup {
        return this.frmMember.get('contactDetail') as FormGroup;
    }

    private getImage() {
        this.memberService.getImage(this.memberId).subscribe(x => {
            this.image = x;
        })
    }

    private getTypeData() {
        this.lookupService.lookup(LookupCategory.MemberType).subscribe(result => {
            this.typeData = result;
        })
    }

    cancel() {
        if (this.isEditMode) {
            this.router.navigate(['../..', 'dashboard', this.memberId], { relativeTo: this.activatedRoute });
        } else {
            this.router.navigate(['..', 'list'], { relativeTo: this.activatedRoute });
        }
    }

    private upload() {
        if (this.uploadedImage) {
            this.memberService.uploadImage(this.memberId, this.uploadedImage).subscribe(() => {
                this.cancel();
            })
        } else {
            this.cancel();
        }
    }

    private create(member: Member) {
        this.memberService.add(member).subscribe(x => {
            this.upload();
        })
    }

    private update(member: Member) {
        this.memberService.update(member.memberId, member).subscribe(x => {
            this.upload();
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmMember.invalid) {
            return;
        }
        const formData = this.frmMember.value;
        const member: Member = Object.assign(this.memberData || {}, formData);
        if (this.isEditMode) {
            this.update(member);
        } else {
            this.create(member);
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }
}