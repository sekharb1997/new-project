import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { AccessRole, Module, SecurityRole } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/lib';
import { SecurityRoleService } from 'projects/security/src/app/core/service/role.service';

@Component({
  selector: 'app-role-configuration',
  templateUrl: './role-configuration.component.html',
  styleUrls: ['./role-configuration.component.scss']
})
export class RoleConfigurationComponent implements OnInit {

  @Input()
  get selectedRole(): SecurityRole { return this._selectedRole; }
  set selectedRole(selectedRole: SecurityRole) {
    this._selectedRole = selectedRole;
    this.getRoleConfiguration();
  }
  private _selectedRole = null;
  @Input() editable: boolean = false;
  role: SecurityRole = null;

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: SecurityRoleService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChange) {
    if(!changes['editable'].currentValue && !changes['editable'].firstChange && changes['editable'].previousValue) {
      this.getRoleConfiguration();
    }
  }

  private getRoleConfiguration() {
    this.spinner.show();
    this.roleService.getRolesByRoleName(this.selectedRole?.roleName).subscribe((role: SecurityRole) => {
        this.role = role;
        this.handleRole(role);
        this.spinner.hide();
    }, (error) => {
        this.spinner.hide();
    });
  }

  private handleRole(role: SecurityRole) {
    if (role?.modulesList?.length > 0) {
      role?.modulesList?.forEach(module => {
        if (module?.screensList?.length > 0) {
          module?.screensList?.forEach(screen => {
            if (screen?.accessList?.length > 0) {
              screen?.accessList?.forEach(access => {
                switch (access?.accessType) {
                  case AccessRole.ADD: {
                    screen.add = {
                      value: access.isSeleted,
                      isVisible: true,
                      label: access?.groupName
                    }
                    break;
                  }
                  case AccessRole.EDIT: {
                    screen.edit = {
                      value: access.isSeleted,
                      isVisible: true,
                      label: access?.groupName
                    }
                    break;
                  }
                  case AccessRole.VIEW: {
                    screen.view = {
                      value: access.isSeleted,
                      isVisible: true,
                      label: access?.groupName
                    };
                    break;
                  }
                  case AccessRole.DELETE: {
                    screen.delete = {
                      value: access.isSeleted,
                      isVisible: true,
                      label: access?.groupName
                    };
                    break;
                  }
                }
              })
            }
          })
        }
      })
    }
  }

  configure() {
    const accessList: string[] = this.getSelectedAccessList();
    this.spinner.show();
    this.roleService.configure(this.selectedRole?.roleName, accessList).subscribe((role: SecurityRole) => {
      this.getRoleConfiguration();
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private getSelectedAccessList(): string[] {
    const accessList: string[] = [];
    if (this.role?.modulesList?.length > 0) {
      this.role?.modulesList?.forEach(module => {
        if (module?.screensList?.length > 0) {
          module?.screensList?.forEach(screen => {
            if (screen?.add?.isVisible && screen?.add?.value) {
              accessList.push(screen?.add?.label);
            }
            if (screen?.edit?.isVisible && screen?.edit?.value) {
              accessList.push(screen?.edit?.label);
            }
            if (screen?.view?.isVisible && screen?.view?.value) {
              accessList.push(screen?.view?.label);
            }
            if (screen?.delete?.isVisible && screen?.delete?.value) {
              accessList.push(screen?.delete?.label);
            }
          })
        }
      })
    }
    return accessList;
  }

  isModuleVisible(module: Module) {
    let isVisible = false;
    if (module?.screensList?.length > 0) {
      for (const screen of module?.screensList) {
        if (screen?.add?.value) {
          isVisible = true;
        }
        if (screen?.delete?.value) {
          isVisible = true;
        }
        if (screen?.edit?.value) {
          isVisible = true;
        }
        if (screen?.view?.value) {
          isVisible = true;
        }
      }
    }
    return isVisible;
  }

}
