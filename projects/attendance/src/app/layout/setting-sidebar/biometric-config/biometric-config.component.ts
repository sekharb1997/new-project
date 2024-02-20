import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {MessageService, RoleService} from "../../../../../../common/src/lib";
import {BiometricConfig} from "models";
import {AttendanceService} from "@attendance-core";
import {NgxSpinnerService} from "ngx-spinner";
import {ProfileType} from "../../../../../../model/enum/ProfileType";
import {FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Subject} from "rxjs";
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'biometric-config',
  templateUrl: './biometric-config.component.html',
  styleUrls: ['./biometric-config.component.scss']
})
export class BiometricConfigComponent implements OnInit {

    onClose: Subject<boolean> = new Subject();
    profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
    profileType: string = ProfileType.Student;
    selectedConfig: BiometricConfig = null;
    isEditMode: boolean;
    data: { profileType: string, configs: BiometricConfig[] } = {profileType: ProfileType.Student, configs: []};
    configs: BiometricConfig[] = [];
    configForm: FormGroup;
    initialState: BiometricConfig[] = [];
    isEdit: boolean = true;
    optionsAvailable: { name: string, value: string }[] = [{name: 'Present (Ontime)', value: 'P_O'}, {
        name: 'Present (Late Entry)',
        value: 'P_L'
    }];
    inbetweenGraceAndShiftEndOptions: { name: string, value: string }[] = [{
        name: 'Present (Late Entry)',
        value: 'P_L'},{name: 'Absent' , value: 'A'}
    ];
    constructor(private router: Router, private roleService: RoleService, private attendanceService: AttendanceService,
                private activatedRoute: ActivatedRoute,
                private spinner: NgxSpinnerService,
                private messageService: MessageService,
                private formBuilder: FormBuilder,
                private toastr: ToastrService) {
    }

    edit() {
        this.isEdit = false;
        this.isEditMode = true;
        this.initialState = [...this.configs];
    }

    save() {
        if (this.configForm.invalid) {
            return;
        }
        // Prepare form data to send
        const formData = [...this.configs];
        for (let rowIndex = 0; rowIndex < this.configsFormArray.length; rowIndex++) {
            if (this.configsFormArray.controls[rowIndex].value.value != null) {
                formData[rowIndex]['value'] = this.configsFormArray.controls[rowIndex].value.value;
            }
        }
        this.spinner.show();
        if (this.isEditMode) {
            this.attendanceService.updateBiometricSetup(this.profileType, formData).subscribe((configs: BiometricConfig[]) => {
                    this.configs = configs;
                    this.spinner.hide();
                    this.toastr.success('Request has been submitted successfully.','Success');
                    this.resetFormData();
                    this.isEdit = true;
                    this.isEditMode = false;
                },
                error => {
                    this.configs = [];
                    this.spinner.hide();
                    this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
                });
        }
    }

    onValueChange(rowIndex) {
    }

    private createForm() {
        this.configForm = this.formBuilder.group({
            profileType: [this.profileType, [Validators.required]],
            configs: this.formBuilder.array([])
        });
    }

    get configsFormArray() {
        return this.configForm.controls['configs'] as FormArray;
    }

    ngOnInit() {
        this.getQueryData();
        this.createForm();
    }

    private getQueryData() {
        this.activatedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.get();
        });
    }

    private setData(params) {
        this.profileType = params.profileType;
    }

    private get() {
        this.configs = [];
        this.spinner.show();
        this.attendanceService.getBiometricSetup(this.profileType).subscribe((configs: BiometricConfig[]) => {
                this.configs = configs;
                this.initialState = [...this.configs];
                this.spinner.hide();
                this.resetFormData();
            },
            error => {
                this.configs = [];
                this.spinner.hide();
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    profileTypeChanged() {
        this.selectedConfig = null;
        this.profileType = this.configForm.value.profileType;
        this.get();
    }

    cancel() {
        this.isEdit = true;
        this.configs = [...this.initialState];
        this.resetFormData();
    }

    private resetFormData() {
        this.configsFormArray.clear();
        this.configs.forEach(item => {
            this.configsFormArray.push(
                this.formBuilder.group({
                    name: [item.name, Validators.required],
                    displayText: [item.displayText, Validators.required],
                    type: [item.type, Validators.required],
                    value: [item.value, Validators.required]
                })
            );
        });
    }

    saveClose() {
        this.onClose.next(true);
    }

}
