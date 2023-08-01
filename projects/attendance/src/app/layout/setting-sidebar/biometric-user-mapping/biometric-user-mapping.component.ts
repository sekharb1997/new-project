import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {NgxSpinnerService} from "ngx-spinner";
import {DeviceService} from "../../../core/service/device.service";
import {UserBiometricMappingType} from "../../../../../../model/user-biometric-mapping";
import {CommonUtility, LookupService, MessageService, RoleService} from "../../../../../../common/src/lib";
import {Device} from "../../../../../../model/device";
import {ProfileType} from "../../../../../../model/enum/ProfileType";
import {LookupCategory} from "models";
import { FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import { ActivatedRoute } from "@angular/router";

@Component({
    selector: 'biometric-user-mapping',
    templateUrl: './biometric-user-mapping.component.html',
    styleUrls: ['./biometric-user-mapping.component.scss']
})
export class BiometricUserMappingComponent implements OnInit {

    profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
    profileType: string = ProfileType.Student;
    employeeProfileType: string = ProfileType.Employee;
    studentProfileType: string = ProfileType.Student;
    classroomId: number;
    userBiometricMappings: UserBiometricMappingType[] = [];
    isEdit: boolean = true;
    isEditMode: boolean = false;
    initialState = [];
    biometricNotMappedMessage: { message: string, show: boolean } =
        {message: 'Biometric Mapping details are not available for the selected class.', show: false};
    userBiometricMappingForm: FormGroup;
    columnMetaInfo: any;

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    departmentOptions: any[] = [];
    department: any;

    classroomChangeEvent(item: number) {
        this.classroomId = item;
    }

    constructor(private spinner: NgxSpinnerService, private deviceService: DeviceService, private messageService: MessageService,
                private roleService: RoleService, private lookupService: LookupService, private formBuilder: FormBuilder,
                private toastr: ToastrService, private activatedRoute: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.createForm();
        this.getQueryData();
        this.getDepartmentOptions();
    }

    private createForm() {
        this.userBiometricMappingForm = this.formBuilder.group({
            profileType: [this.profileType, [Validators.required]],
            classroomId: [this.classroomId],
            department: [this.department],
            userBiometricMappings: this.formBuilder.array([])
        });
    }

    get userBiometricMappingsFormArray() {
        return this.userBiometricMappingForm.controls['userBiometricMappings'] as FormArray;
    }

    public userBiometricIdChange(rowIndex, event) {
        this.userBiometricMappingsFormArray.controls[rowIndex].value.userBiometricId = event.target.value;
    }

    private getQueryData() {
        this.activatedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.getBiometricUserMappings(true);
        });
    }

    private setData(params) {
        this.profileType = params.profileType;
        this.userBiometricMappingForm.value['profileType'] = this.profileType;
        if(this.profileType === this.studentProfileType)
        {
            this.classroomId = params.classroomId;
            this.userBiometricMappingForm.value.classroomId = params.classroomId;        
        }
        else
        {
            this.department = params.department;
            this.userBiometricMappingForm.value.department= params.department;
        }
    }

    profileTypeChanged() {
        this.profileType = this.userBiometricMappingForm.value['profileType'];
        this.userBiometricMappingForm.value['department'] = null;
        this.userBiometricMappingForm.value['classroomId'] = null;
        this.userBiometricMappings = [];        
    }
    
    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getBiometricUserMappings(showNotMapped: boolean) {
        this.isEdit = true;
        this.isEditMode = false;
        if (this.userBiometricMappingForm.invalid) {
            return;
        }
        if (this.userBiometricMappingForm.value['profileType'] == this.studentProfileType
            && this.userBiometricMappingForm.value['classroomId'] == null) {
            this.toastr.error('Please select classroom');
            return;
        }
        if (this.userBiometricMappingForm.value['profileType'] == this.employeeProfileType
            && this.userBiometricMappingForm.value['department'] == null) {
            this.toastr.error('Please select department');
            return;
        }
        if (this.userBiometricMappingForm.value['classroomId'] || this.userBiometricMappingForm.value['department']) {
            this.spinner.show();
            this.biometricNotMappedMessage.show = false;
            const data = { ...this.userBiometricMappingForm.value };
            this.deviceService.getUserBiometricMappingByClassroomId(data.profileType,
                data.classroomId, data.department, showNotMapped)
                .subscribe((userBiometricMappings: UserBiometricMappingType[]) => {
                    this.userBiometricMappings = userBiometricMappings;
                    this.resetFormData(data);
                    this.spinner.hide();
                },
                error => {
                    this.setData(data);
                    this.userBiometricMappings = [];
                    this.spinner.hide();
                    if (this.biometricNotMappedMessage.message !== error?.error?.message) {
                        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
                    } else {
                        this.biometricNotMappedMessage.show = true;
                    }
                });
        }
    }

    private resetFormData(data) {
        this.userBiometricMappingForm.patchValue(data);
        this.userBiometricMappingsFormArray.clear();
        this.userBiometricMappings.forEach(item => {
            this.userBiometricMappingsFormArray.push(
                this.formBuilder.group({
                    userBiometricId: [item.userBiometricId]
                })
            );
        });
    }

    edit() {
        this.isEdit = false;
        this.isEditMode = true;
        this.initialState = [...this.userBiometricMappings];
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    cancel() {
        this.isEdit = true;
        this.isEditMode = false;
        this.userBiometricMappings = [...this.initialState];
        this.resetFormData(this.userBiometricMappingForm.value);
    }

    showNotMapped() {
        this.getBiometricUserMappings(true);
    }

    save() {
        const formData = [...this.userBiometricMappings];
        this.initialState = [...this.userBiometricMappings];
        for (let rowIndex = 0; rowIndex < this.userBiometricMappingsFormArray.length; rowIndex++) {
            if (this.userBiometricMappingsFormArray.controls[rowIndex].value.userBiometricId != null) {
                formData[rowIndex]['userBiometricId'] = this.userBiometricMappingsFormArray.controls[rowIndex].value.userBiometricId;
            }
        }
        if (formData && formData.length > 0) {
            this.spinner.show();
            this.deviceService.updateBiometricUserMapping(formData).subscribe((result) => {
                this.isEdit = true;
                this.getBiometricUserMappings(true);
                this.spinner.hide();
                this.messageService.success('User Biometric Data', 'Data Updated Successfully');
            }, (error) => {
                console.log(error);
                this.isEdit = true;
                this.spinner.hide();
            });
            this.spinner.hide();
        } else {
            this.messageService.success('Student House Mapping Data', 'Please select category field');
        }
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            this.departmentOptions = x;
        });
    }
}
