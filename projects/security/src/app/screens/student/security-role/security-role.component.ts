import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { SecurityRole } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { SecurityRoleService } from '../../../core/service/role.service';
import { AddRolePopupComponent } from './add-role-popup/add-role-popup.component';
import { RoleConfigurationComponent } from './role-configuration/role-configuration.component';
import { RoleService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-security-role',
  templateUrl: './security-role.component.html',
  styleUrls: ['./security-role.component.scss']
})
export class SecurityRoleComponent implements OnInit {

  roles: SecurityRole[] = [];
  selectedRole: SecurityRole;
  roleModalRef: BsModalRef;
  editable: boolean = false;
  @ViewChild(RoleConfigurationComponent) roleConfig: RoleConfigurationComponent;
  @ViewChild('roleDeleteModal') roleDeleteModal: TemplateRef<any>;
  modalRef: BsModalRef;
  errorText: any;
  roleName: any;

  constructor(
    private role: RoleService,
    private spinner: NgxSpinnerService,
    private roleService: SecurityRoleService,
    private modalService: BsModalService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initialization();
  }

  private initialization() {
    this.getAllRoles();
  }

  private getAllRoles() {
    this.selectedRole = null;
    this.spinner.show();
    this.roleService.getRoles().subscribe((roles: SecurityRole[]) => {
      this.roles = roles;
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
    });
  }

  selectRole(role: SecurityRole) {
    this.selectedRole = role;
    this.editable = false;
  }

  delete(role: SecurityRole, forceDeleteInd?: any) {
    this.spinner.show();
    this.roleService.deleteRole(role?.roleName, forceDeleteInd).subscribe((role: SecurityRole) => {
      this.toastr.success('Request has been submitted successfully.','Success');
      if (forceDeleteInd) {
        this.modalRef.hide();
      }
      this.getAllRoles();
      this.spinner.hide();
    }, (error) => {
      console.log(error)
      if (error.status === 406) {
        this.errorText = error['error'].message;
        this.roleName = role;
        this.modalRef = this.modalService.show(this.roleDeleteModal, { class: "modal-md" });
      }
      this.spinner.hide();
    });
  }

  addRole() {
    const initialState = {};
    this.roleModalRef = this.modalService.show(AddRolePopupComponent, { initialState, class: "modal-lg" });
    this.roleModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.getAllRoles();
      }
    });
  }

  actionButton(event) {
    event.stopPropagation();
  }

  makeEditable() {
    this.editable = true;
  }

  cancel() {
    this.selectRole(this.selectedRole);
  }

  save() {
    this.roleConfig.configure();
    this.editable = false;
  }

  securityRights(group: string) {
    return this.role.securityRights(group);
  }
}
