import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SmsSetup } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import { SmsSetupService } from '../../core/service/sms-setup.service';

@Component({
  selector: 'app-sms-setup',
  templateUrl: './sms-setup.component.html',
  styleUrls: ['./sms-setup.component.scss']
})
export class SmsSetupComponent implements OnInit {

  smsSetupForm: FormGroup;
  smsSetupData: SmsSetup = null;
  isEditable = false;
  isFormSubmitted: boolean;
  smsSetupId: any;

  @Output()
  change: EventEmitter<any> = new EventEmitter();

  constructor(
    private spinner: NgxSpinnerService,
    private formBuilder: FormBuilder,
    private smsSetupService: SmsSetupService,
    private roleService: RoleService
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.getSmsSetupList();
  }

  private createForm() {
    this.smsSetupForm = this.formBuilder.group({
      smsSetupId: [null],
      gatewayName: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      senderId: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      clientId: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      authKey: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      userName: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      password: [{ value: '', disabled: !this.isEditable }, [Validators.required]]
    });
  }

  private getSmsSetupList() {
    this.spinner.show();
    this.smsSetupService.getSmsSetup().subscribe(
      (result: SmsSetup) => {
        this.smsSetupData = result;
        this.smsSetupId = this.smsSetupData?.smsSetupId;
        const smsSetupData = Object.assign(this.smsSetupData, {});
        this.smsSetupForm.patchValue(smsSetupData);
        this.spinner.hide();
      },
      () => {
        this.smsSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  private resetForm() {
    this.smsSetupForm.patchValue({
      smsSetupId: null,
      gatewayName: "",
      senderId: "",
      clientId: "",
      authKey: "",
      userName: "",
      password: ""
    });
  }

  deleteSmsSetup() {
    this.spinner.show();
    this.smsSetupService.deleteSmsSetup(this.smsSetupId).subscribe(
      (deleteRes) => {
        this.spinner.hide();
        this.smsSetupData = null;
        this.smsSetupId = null;
        this.resetForm();
        this.getSmsSetupList();
        this.cancel();
      },
      () => (this.spinner.hide())
    );
  }

  save() {
    this.isFormSubmitted = true;
    if (this.smsSetupForm.invalid) {
      return false;
    }
    if (this.smsSetupId) {
      this.updateSmsSetup();
    } else {
      this.saveSmsSetup();
    }
  }

  private updateSmsSetup() {
    this.spinner.show();
    this.smsSetupForm.value['smsSetupId'] = this.smsSetupId;
    this.smsSetupService.updateSmsSetup(this.smsSetupForm.value).subscribe(
      (result: SmsSetup) => {
        this.smsSetupData = result;
        const smsSetupData = Object.assign(this.smsSetupData, {});
        this.smsSetupForm.patchValue(smsSetupData);
        this.smsSetupId = this.smsSetupData.smsSetupId;
        this.smsSetupForm.disable();
        this.isEditable = false;
        this.spinner.hide();
      },
      () => {
        this.smsSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  private saveSmsSetup() {
    this.spinner.show();
    this.smsSetupService.add(this.smsSetupForm.value).subscribe(
      (result: SmsSetup) => {
        this.smsSetupData = result;
        const smsSetupData = Object.assign(this.smsSetupData, {});
        this.smsSetupForm.patchValue(smsSetupData);
        this.smsSetupId = this.smsSetupData.smsSetupId;
        this.smsSetupForm.disable();
        this.isEditable = false;
        this.spinner.hide();
      },
      () => {
        this.smsSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  addSmsSetup() {
    this.resetForm();
    this.smsSetupData = new SmsSetup();
    this.edit();
  }

  edit() {
    this.isEditable = true;
    this.smsSetupForm.controls['gatewayName'].enable();
    this.smsSetupForm.controls['senderId'].enable();
    this.smsSetupForm.controls['clientId'].enable();
    this.smsSetupForm.controls['authKey'].enable();
    this.smsSetupForm.controls['userName'].enable();
    this.smsSetupForm.controls['password'].enable();
  }

  cancel() {
    if (!this.smsSetupId) {
      this.smsSetupData = null;
    }
    this.getSmsSetupList();
    this.isEditable = false;
    this.smsSetupForm.controls['gatewayName'].disable();
    this.smsSetupForm.controls['senderId'].disable();
    this.smsSetupForm.controls['clientId'].disable();
    this.smsSetupForm.controls['authKey'].disable();
    this.smsSetupForm.controls['userName'].disable();
    this.smsSetupForm.controls['password'].disable();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
