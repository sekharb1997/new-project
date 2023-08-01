import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonConstant } from 'projects/common/src/public-api';
import { NgxSpinnerService } from 'ngx-spinner';
import { SecurityUser, Student } from 'models';
import { SecurityService } from '../../../core/service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditUserComponent } from '../../../shared/components/add-edit-user/add-edit-user.component';
import { AddEditSmartParentComponent } from '../../../shared/components/add-edit-user/add-edit-smart-parent.component';
import { AddEditRoleComponent } from '../../../shared/components/add-edit-role/add-edit-role.component';
import { RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss'],
})
export class StudentListComponent {
    securityUser: SecurityUser[] = [];
    temp: SecurityUser[] = [];
    students: Student[] =[];
    searchString;
    loading: boolean;
    columnMetaInfo: any;
    isSubmitted = false;
    search: { [key: string]: any } = {
        orderBy: 'id',
        direction: 'asc',
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    loadingIndicator = true;
    reorderable = true;
    userModalRef: BsModalRef;
    columns = [{ prop: 'username' }, { name: 'appName' }, { name: 'id', sortable: false }];
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    userSetupFor: string = 'Employee';
    classroomId = null;
    @ViewChild('aksharTable') table: any;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private spinner: NgxSpinnerService,
        private securityService: SecurityService,
        private modalService: BsModalService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.getAllStudentData();
    }

    selectedPageChange = () => {
        this.securityUser = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllStudentData();
    }

    private getAllStudentData() {
        this.loading = true;
        this.spinner.show();
        const searchParams = Object.assign(this.search, {});
        this.securityService.allSecurityUser(searchParams).subscribe((result: any) => {
            this.securityUser = result['content'];
            this.temp = result['content'];
            this.total = result['totalElements'];
            const responseLength = result.content.length;
            if (responseLength <= (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
            this.loading = false;
            this.loadingIndicator = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
        });
    }

    updateFilter(event) {
        const val = event.target.value.toLowerCase();
        const temp = this.temp.filter(d => {
          return d.employee?.fullName.toLowerCase().indexOf(val) !== -1
            || !val;
        });
        console.log(temp)
        this.securityUser = temp;
        this.search.page = 0;
        this.total = this.securityUser.length;
      }

    goToDashboard(item: any) {
        this.router.navigate(['..', 'dashboard', item.studentProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getAllStudentData();
        // this.getAllEmployeeData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    statusCheck(value) {
        return value;
    }

    deleteUser(modal: any, index: number, employeeProfileId: number, appName: string) {
        this.loading = true;
        this.securityService.deleteUser(employeeProfileId, appName).subscribe(
            () => {
                this.loading = false;
                Swal.fire({
                    title: 'Deleted!',
                    text: 'User has been deleted.',
                    icon: 'success',
                    allowOutsideClick: false
                });
                this.getAllStudentData();
            },
            (error) => {
                this.loading = false;
                if (error.status === 406) {
                    Swal.fire({
                        title: 'Error!',
                        text: error.message,
                        icon: 'error',
                        allowOutsideClick: false
                    });
                }
            }
        );
    }

    addEditUser(rowIndex?: number) {
        const userData = this.securityUser[rowIndex];
        const initialState = {
            securityUser: { ...userData }
        };
        this.userModalRef = this.modalService.show(AddEditUserComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getAllStudentData();
            }
        });
    }

    addEditSmartParent(rowIndex?: number) {
        const userData = this.securityUser[rowIndex];
        const initialState = {
            securityUser: { ...userData }
        };
        this.userModalRef = this.modalService.show(AddEditSmartParentComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getAllParentData();
            }
        });
    }

    addEditRole(rowIndex?: number) {
        const userData = this.securityUser[rowIndex];
        const initialState = {
            securityUser: { ...userData }
        };
        this.userModalRef = this.modalService.show(AddEditRoleComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getAllStudentData();
            }
        });

    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
    
  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  getAllParentData()
  {
    this.loading = true;
        this.spinner.show();
        const searchParams = {
            classroomId : this.classroomId
        };
        this.securityService.getParentUsers(searchParams).subscribe((result: any) => {
            this.students = result;
            this.total = result.length;
            this.loading = false;
            this.loadingIndicator = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
        });
  }

  submit = () => {
    this.isSubmitted = true;
    this.students = [];
    this.getAllParentData();
  }

  deleteParent(modal: any, index: number, userAppAccessId: number) {
    this.loading = true;
    this.securityService.deleteParent(userAppAccessId).subscribe(
        () => {
            this.loading = false;
            Swal.fire({
                title: 'Deleted!',
                text: 'User has been deleted.',
                icon: 'success',
                allowOutsideClick: false
            });
            this.getAllParentData();
        },
        (error) => {
            this.loading = false;
            if (error.status === 406) {
                Swal.fire({
                    title: 'Error!',
                    text: error.message,
                    icon: 'error',
                    allowOutsideClick: false
                });
            }
        }
    );
}

classroomChangeEvent(item: number) {
    this.isSubmitted = false;
    this.students = [];
    console.log('-->item '+item);
}

userSetupForChanged() {
    console.log(this.userSetupFor);
}

}
