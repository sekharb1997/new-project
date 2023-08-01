import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmailSetup } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { EmailSetupService } from '../../core/service/email-setup.service';

@Component({
  selector: 'app-email-setup',
  templateUrl: './email-setup.component.html',
  styleUrls: ['./email-setup.component.scss']
})
export class EmailSetupComponent implements OnInit {

  emailSetupForm: FormGroup;
  emailSetupData: EmailSetup = null;
  isEditable = false;
  isFormSubmitted: boolean;
  emailSetupId: any;

  constructor(private spinner: NgxSpinnerService,
    private formBuilder: FormBuilder,
    private EmailSetupService: EmailSetupService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private uploadService: UploadService,) { 
      this.createForm();
    }

    
  ngOnInit(): void {
    this.getEmailSetupList();
  }

  private createForm() {
    this.emailSetupForm = this.formBuilder.group({
      emailSetupId: [null],
      host: [{ value: 'smtp.gmail.com', disabled: !this.isEditable }, [Validators.required]],
      senderId: [{ value: '', disabled: !this.isEditable }],
      port: [{ value: '587', disabled: !this.isEditable }, [Validators.required]],
      userName: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      password: [{ value: '', disabled: !this.isEditable }, [Validators.required]]
    });
  }

  private getEmailSetupList() {
    this.spinner.show();
    this.EmailSetupService.getEmailSetup().subscribe(
      (result: EmailSetup) => {
        this.emailSetupData = result;
        this.emailSetupId = this.emailSetupData?.emailSetupId;
        const emailSetupData = Object.assign(this.emailSetupData, {});
        this.emailSetupForm.patchValue(emailSetupData);
        this.spinner.hide();
      },
      () => {
        this.emailSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  private resetForm() {
    this.emailSetupForm.patchValue({
      emailSetupId: null,
      senderId: "",
      userName: "",
      password: ""
    });
  }

  deleteEmailSetup() {
    this.spinner.show();
    this.EmailSetupService.deleteEmailSetup(this.emailSetupId).subscribe(
      (deleteRes) => {
        this.spinner.hide();
        this.emailSetupData = null;
        this.emailSetupId = null;
        this.resetForm();
        this.getEmailSetupList();
        this.cancel();
      },
      () => (this.spinner.hide())
    );
  }

  save() {
    this.isFormSubmitted = true;
    if (this.emailSetupForm.invalid) {
      return false;
    }
    if (this.emailSetupId) {
      this.updateEmailSetup();
    } else {
      this.saveEmailSetup();
    }
  }

  private updateEmailSetup() {
    this.spinner.show();
    this.emailSetupForm.value['emailSetupId'] = this.emailSetupId;
    this.EmailSetupService.updateEmailSetup(this.emailSetupForm.value).subscribe(
      (result: EmailSetup) => {
        this.emailSetupData = result;
        const emailSetupData = Object.assign(this.emailSetupData, {});
        this.emailSetupForm.patchValue(emailSetupData);
        this.emailSetupId = this.emailSetupData.emailSetupId;
        this.emailSetupForm.disable();
        this.isEditable = false;
        this.spinner.hide();
      },
      () => {
        this.emailSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  private saveEmailSetup() {
    this.spinner.show();
    this.EmailSetupService.add(this.emailSetupForm.value).subscribe(
      (result: EmailSetup) => {
        this.emailSetupData = result;
        const emailSetupData = Object.assign(this.emailSetupData, {});
        this.emailSetupForm.patchValue(emailSetupData);
        this.emailSetupId = this.emailSetupData.emailSetupId;
        this.emailSetupForm.disable();
        this.isEditable = false;
        this.spinner.hide();
      },
      () => {
        this.emailSetupData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  addEmailSetup() {
    this.resetForm();
    this.emailSetupData = new EmailSetup();
    this.edit();
  }

  edit() {
    this.isEditable = true;
    this.emailSetupForm.controls['host'].enable();
    this.emailSetupForm.controls['senderId'].enable();
    this.emailSetupForm.controls['port'].enable();
    this.emailSetupForm.controls['userName'].enable();
    this.emailSetupForm.controls['password'].enable();
  }

  cancel() {
    if (!this.emailSetupId) {
      this.emailSetupData = null;
    }
    this.getEmailSetupList();
    this.isEditable = false;
    this.emailSetupForm.controls['host'].disable();
    this.emailSetupForm.controls['senderId'].disable();
    this.emailSetupForm.controls['port'].disable();
    this.emailSetupForm.controls['userName'].disable();
    this.emailSetupForm.controls['password'].disable();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  getGmailSMTPHelpDocument() {
    const params = {
      module: 'General',
      fileName: 'Templates/STEPS_FOR_GMAIL_APP_PASSWORD_GENERATION.docx',
    }
    this.uploadService.getDocument(params).subscribe((data) => {
      if (data && data.status !== 406) {
        window.open(data.URL, '_blank');
      } else {
        this.toastr.error('No such document available');
      }
    }, err => {
      this.toastr.error('Error while downloading the document');
    });
  }

}
