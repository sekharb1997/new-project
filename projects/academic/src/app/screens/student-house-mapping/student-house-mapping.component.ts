import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StudentHouseMappingType, LookupCategory } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService, RoleService } from 'projects/common/src/lib';
import { StudentHouseMappingService } from '@academic-core';

@Component({
  selector: 'app-student-house-mapping',
  templateUrl: './student-house-mapping.component.html',
  styleUrls: ['./student-house-mapping.component.scss']
})
export class StudentHouseMapping implements OnInit {

  classroomId: number;
  categoryMappings: StudentHouseMappingType[] = [];
  houseCategories: any[] = [];
  isEdit: boolean = true;
  editing = {};
  house: any[] = [];

  constructor(
    private studentHouseMappingService: StudentHouseMappingService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private lookupService: LookupService,
    private activedRoute: ActivatedRoute,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.getHouseCategoryLookup();
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.setData(result);
      this.getStudentHouseMappings();
    })
  }

  private setData(params) {
    this.classroomId = params.classroomId;
  }

  // private getQueryData() {
  //   this.activedRoute.queryParams.subscribe(params => {
  //     this.classroomId = params.classroomId;
  //     this.getStudentHouseMappings();
  //   });
  // }

  classroomChangeEvent(item: number) {
    this.classroomId = item;
  }


  getStudentHouseMappings() {
    if (this.classroomId) {
      this.spinner.show();
      this.studentHouseMappingService.getStudentHouseMappingByClassroomId(this.classroomId).subscribe((categoryMappings: StudentHouseMappingType[]) => {
        this.categoryMappings = categoryMappings;
        this.spinner.hide();
      },
        error => {
          this.categoryMappings = [];
          this.spinner.hide();
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        });
    }
  }

  private getHouseCategoryLookup() {
    this.lookupService.lookup(LookupCategory.STUDENT_HOUSE).subscribe((x: any[]) => {
      if (x && x.length > 0) {
        this.houseCategories = x;
      } else {
        this.houseCategories = [];
      }
    }, err => {
      this.houseCategories = [];
    });
  }

  updateSelectValue(event, cell, rowIndex) {
    console.log(event);
    this.categoryMappings[rowIndex][cell] = event;
    this.categoryMappings = [...this.categoryMappings];
  }

  edit() {
    this.editing['-value'] = true;
    this.isEdit = false
    this.getHouseCategoryLookup();
    if (this.categoryMappings && this.categoryMappings.length > 0) {
      for (let i = 0; i < this.categoryMappings.length; i++) {
        this.house[i] = this.categoryMappings[i]['houseName'];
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
      this.studentHouseMappingService.updateStudentHouseMapping(this.categoryMappings).subscribe((result) => {
        this.editing['-value'] = false;
        this.isEdit = true;
        this.getStudentHouseMappings();
        this.spinner.hide();
        this.messageService.success('Student House Mapping Data', 'Data Updated Successfully');
      }, (error) => {
        console.log(error);
        this.spinner.hide();
      });
    } else {
      this.messageService.success('Student House Mapping Data', 'Please select category field');
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
