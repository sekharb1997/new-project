import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { SecurityRole } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/lib';
import { SecurityRoleService } from 'projects/security/src/app/core/service/role.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-role-popup',
  templateUrl: './add-role-popup.component.html',
  styleUrls: ['./add-role-popup.component.scss']
})
export class AddRolePopupComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  roleForm = new FormGroup({
    roleName: new FormControl(null)
  });
  isFormSubmitted: boolean;

  constructor(
    private bsModalRef: BsModalRef,
    private roleService: SecurityRoleService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService) { }

  ngOnInit(): void { }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.roleForm.value);
    this.close();
  }

  save(modal: any) {
    this.isFormSubmitted = true;
    if (this.roleForm.invalid) {
      return;
    }
    const formValue = this.roleForm.value;
    this.spinner.show();
    this.roleService.addRole(formValue).subscribe((role: SecurityRole) => {
      this.spinner.hide();
      modal.fire();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

}
