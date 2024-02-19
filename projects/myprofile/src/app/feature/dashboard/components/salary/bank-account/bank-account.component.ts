import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeBankAccountService, EmployeeDashboardService } from '@hr-core';
import { BankAccount, EmpBankAccount, EmployeeBasicInfo } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'app-bank-account',
  templateUrl: './bank-account.component.html',
  styleUrls: ['./bank-account.component.scss']
})
export class BankAccountComponent implements OnInit {

  employeeDetail: EmployeeBasicInfo;
  bankAccountForm: FormGroup;
  bankAccountData: EmpBankAccount = null;
  isEditable = false;
  isFormSubmitted: boolean;

  @Output()
  change: EventEmitter<any> = new EventEmitter();

  constructor(
    private spinner: NgxSpinnerService,
    private formBuilder: FormBuilder,
    private messageService: MessageService,
    private employeeBankAccountService: EmployeeBankAccountService,
    private employeeDashboardService: EmployeeDashboardService,
    private roleService: RoleService
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.employeeDetail = this.employeeDashboardService.dataStore.employeeData;
    this.bankAccountForm.patchValue({
      employee: this.employeeDetail
    })
    this.getBankAccount();
  }

  private createForm() {
    this.bankAccountForm = this.formBuilder.group({
      employeeBankAccountId: [null],
      accountNickName: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      bankName: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      accountNumber: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      ifscCode: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
      employee: [{ value: '' }],
    });
  }

  private getBankAccount() {
    if (!this.employeeDetail.employeeProfileId) {
      return;
    }
    this.spinner.show();
    const params = {
      employeeProfileId: this.employeeDetail.employeeProfileId
    }
    this.employeeBankAccountService.getBankAccount(params).subscribe(
      (result: EmpBankAccount) => {
        this.bankAccountData = result;
        const bankAccountData = Object.assign(this.bankAccountData, {
          employee: this.employeeDetail
        });
        this.bankAccountForm.patchValue(bankAccountData);
        this.spinner.hide();
      },
      () => {
        this.bankAccountData = null;
        this.resetForm();
        this.spinner.hide();
      }
    );
  }

  private resetForm() {
    this.bankAccountForm.patchValue({
      employeeBankAccountId: null,
      accountNickName: "",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      employee: this.employeeDetail
    });
  }

  save() {
    this.isFormSubmitted = true;
    if (this.bankAccountForm.invalid) {
      return;
    }
    if (this.bankAccountForm.value.employeeBankAccountId) {
      this.updateBankAccount();
    } else {
      this.saveBankAccount();
    }
  }

  private updateBankAccount() {
    this.spinner.show();
    this.employeeBankAccountService.updateBankAccount(this.bankAccountForm.value).subscribe(
      (result: EmpBankAccount) => {
        this.bankAccountData = result;
        const bankAccountData = Object.assign(this.bankAccountData, {
          employee: this.employeeDetail
        });
        this.bankAccountForm.patchValue(bankAccountData);
        this.messageService.success('Updated', 'Bank account has been updated');
        this.spinner.hide();
        this.cancel();
      },
      () => {
        this.bankAccountData = null;
        this.resetForm();
        this.messageService.success('Error', 'There is something wrong');
        this.spinner.hide();
      }
    );
  }

  private saveBankAccount() {
    this.spinner.show();
    this.employeeBankAccountService.add(this.bankAccountForm.value).subscribe(
      (result: EmpBankAccount) => {
        this.bankAccountData = result;
        const bankAccountData = Object.assign(this.bankAccountData, {
          employee: this.employeeDetail
        });
        this.bankAccountForm.patchValue(bankAccountData);
        this.messageService.success('Saved', 'Bank account has been saved');
        this.spinner.hide();
        this.cancel();
      },
      () => {
        this.bankAccountData = null;
        this.resetForm();
        this.messageService.success('Error', 'There is something wrong');
        this.spinner.hide();
      }
    );
  }

  addBankAccount() {
    this.resetForm();
    this.bankAccountData = new EmpBankAccount();
    this.edit();
  }

  edit() {
    this.isEditable = true;
    this.bankAccountForm.controls['accountNickName'].enable();
    this.bankAccountForm.controls['bankName'].enable();
    this.bankAccountForm.controls['accountNumber'].enable();
    this.bankAccountForm.controls['ifscCode'].enable();
  }

  cancel() {
    if (!this.bankAccountForm.value.employeeBankAccountId) {
      this.bankAccountData = null;
    }
    this.isEditable = false;
    this.bankAccountForm.controls['accountNickName'].disable();
    this.bankAccountForm.controls['bankName'].disable();
    this.bankAccountForm.controls['accountNumber'].disable();
    this.bankAccountForm.controls['ifscCode'].disable();
  }

  securityRights(group: string) {
    return true;
        //return this.roleService.securityRights(group);
  }
}
