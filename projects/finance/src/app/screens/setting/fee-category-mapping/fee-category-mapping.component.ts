import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FeeCategory, LookupCategory } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService, RoleService } from 'projects/common/src/lib';
import { FeeCategoryMappingService } from '../../../core/service/fee-category-mapping.service';

@Component({
  selector: 'app-fee-category-mapping',
  templateUrl: './fee-category-mapping.component.html',
  styleUrls: ['./fee-category-mapping.component.scss']
})
export class FeeCategoryMappingComponent implements OnInit {

  classroomId: number;
  categoryMappings: FeeCategory[] = [];
  feeCategories: string[] = [];
  isEdit: boolean = true;
  editing = {};
  category: any[] = [];

  constructor(
    private feeCategoryMappingService: FeeCategoryMappingService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private lookupService: LookupService,
    private activedRoute: ActivatedRoute,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.getFeeCategoryLookup();
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      this.classroomId = params.classroomId;
      this.getFeeCategory();
    });
  }

  classroomChangeEvent(item: number) {
    this.classroomId = item;
  }

  filter(){
    if (this.classroomId) {
      this.getFeeCategory();
    }
  }

  private getFeeCategory() {
    this.spinner.show();
    this.feeCategoryMappingService.getStudentFeeCategoryMappingByClassroomId(this.classroomId).subscribe((categoryMappings: FeeCategory[]) => {
      this.categoryMappings = categoryMappings;
      this.spinner.hide();
    },
      error => {
        this.categoryMappings = [];
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private getFeeCategoryLookup() {
    this.lookupService.lookup(LookupCategory.FEE_CATEGORY).subscribe((x: string[]) => {
      this.feeCategories = x;
    });
  }

  updateSelectValue(event, cell, rowIndex) {
    this.categoryMappings[rowIndex][cell] = event;
    this.categoryMappings = [...this.categoryMappings];
  }

  edit() {
    this.editing['-value'] = true;
    this.isEdit = false
    this.getFeeCategoryLookup();
    if (this.categoryMappings && this.categoryMappings.length > 0) {
      for (let i = 0; i < this.categoryMappings.length; i++) {
        this.category[i] = this.categoryMappings[i]['feeCategory'];
      }
    }
  }

  cancel() {
    this.isEdit = true;
    this.editing['-value'] = false;
  }

  save() {
    if (this.categoryMappings && this.categoryMappings.length > 0) {
      this.spinner.show();
      this.feeCategoryMappingService.updateStudentFeeCategoryMapping(this.categoryMappings).subscribe((result) => {
        this.editing['-value'] = false;
        this.isEdit = true;
        this.categoryMappings = result;
        this.spinner.hide();
        this.messageService.success('Fee Category Mapping Data', 'Data Updated Successfully');
        this.getFeeCategory();
      }, (error) => {
        console.log(error);
        this.spinner.hide();
      });
    } else {
      this.messageService.success('Fee Category Mapping Data', 'Please select category field');
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
