import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { RoleService } from 'projects/common/src/lib';
import { SettingService } from '../../core';
import { AddEditDataTableSetupComponent } from '../add-edit/add-edit.component';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {
  list: any[] = [];
  loading: boolean;

  group = new FormGroup({
    moduleType: new FormControl(null),
    tableType: new FormControl(null),
  });
  tableOptions: string[] = [];
  modulesOptions: string[] = [];
  dataTableSetupModalRef: BsModalRef;

  constructor(
    private modalService: BsModalService,
    private settingService: SettingService,
    private toastr: ToastrService,
    private roleService: RoleService
  ) {
    const now = new Date();
    this.settingService.getModules().subscribe(res => {
      if (res) {
        this.modulesOptions = res;
      }
    });
  }

  moduleChanged() {
    this.settingService.getTableListByModule(this.group.value['moduleType']).subscribe(res => {
      if (res) {
        this.tableOptions = res;
        this.group.get('tableType').setValue(null);
      }
    });
  }

  ngOnInit() { }

  filter() {
    this.settingService.getDataTableSetup(this.group.value).subscribe(res => {
      if (res) {
        this.list = res;
      }
    });
  }

  addEditDataTableSetup(rowIndex?: number) {
    if (this.group.value['moduleType'] === null || this.group.value['moduleType'] === ''
      || this.group.value['tableType'] === null || this.group.value['tableType'] === '') {
      this.toastr.error('Please filtered data first');
      return;
    }
    let initialState;

    if (rowIndex !== undefined && rowIndex !== null) {
      const dataTableData = this.list[rowIndex];
      dataTableData['module'] = this.group.value['moduleType'];
      dataTableData['tableName'] = this.group.value['tableType'];

      initialState = {
        dataTableSetupData: { ...dataTableData },
      };
    } else {
      const dataTableData = { module: this.group.value['moduleType'], tableName: this.group.value['tableType'] };
      initialState = {
        dataTableSetupData: { ...dataTableData },
      };
    }

    this.dataTableSetupModalRef = this.modalService.show(AddEditDataTableSetupComponent, { initialState, class: "modal-lg" });
    this.dataTableSetupModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.filter();
      }
    });
  }

  deleteDataTableSetup(rowIndex: number, id: number) {
    this.settingService.deleteDataTableSetup(id).subscribe((deleteRes) => {
      this.toastr.success('Request has been submitted successfully.','Success');
      this.filter();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
