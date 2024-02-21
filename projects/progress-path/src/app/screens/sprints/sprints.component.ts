import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ProgressPathService } from '../../core/service/progress-path.service';
import { CommonConstant } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { AddEditSprintComponent } from './add-edit/add-edit.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-sprints',
  templateUrl: './sprints.component.html',
  styleUrls: ['./sprints.component.scss']
})
export class SprintsComponent implements OnInit {
  departmentOptions: any = [];
  department: any;
  sprintData: any = [];
  total: number;
  sprintModalRef: BsModalRef;

  constructor(
    private progressPathService: ProgressPathService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private modalService: BsModalService) { }


  ngOnInit(): void {
    this.progressPathService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
      if (res) {
        this.department = res['department'];
        this.submit();
      }
    });
    this.getDepartmentOptions();
  }

  getDepartmentOptions() {
    this.progressPathService.getDepartments().subscribe((x) => {
      this.departmentOptions = x;
    });
  }

  submit() {
    this.spinner.show();
    this.progressPathService.getAllSprintsData(this.department).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.sprintData = res;
        this.total = this.sprintData.length;
      } else {
        this.sprintData = [];
      }
    }, err => {
      this.spinner.hide();
      this.sprintData = [];
    });
  }

  deleteSprint(rowIndex: number, sprintId: any) {
    this.spinner.show();
    this.progressPathService.deleteSprint(sprintId).subscribe(
      () => {
        this.spinner.hide();
        this.toaster.success('Request has been submitted successfully.','Success');
        this.submit();
      },
      (error) => {
        this.spinner.hide();
        this.toaster.error('Error while deleting sprint', 'Error');
      }
    );
  }

  addEditSprint(rowIndex?: any) {
    let initialState;
    if (rowIndex !== undefined && rowIndex !== null) {
      const sprintData = this.sprintData[rowIndex];
      initialState = {
        sprintData: { ...sprintData },
        department: this.department
      };
    } else {
      initialState = {
        sprintData: null,
        department: this.department
      };
    }

    this.sprintModalRef = this.modalService.show(AddEditSprintComponent, { initialState, class: "modal-lg" });
    this.sprintModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
