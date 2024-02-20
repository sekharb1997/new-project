import { Component, OnInit } from '@angular/core';
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { SchoolService } from "../../core/service";
import { Course, Classroom, NewSchools } from "models";
import { AddEditClassComponent } from "../../shared/components";
import { AddEditSectionComponent } from "../../shared/components/add-edit-section/add-edit-section.component";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { Type } from "../../core/constant";
import { ToastrService } from "ngx-toastr";
import { BranchPopupComponent } from '../../shared/components';
import { FormBuilder } from '@angular/forms';



@Component({
  selector: 'app-branch',
  templateUrl: './branch.component.html',
  styleUrls: ['./branch.component.scss']
})
export class BranchComponent implements OnInit {
  schoolForm:any;
  isEdit: boolean = false;
  title: string = "class";
  selectedCourse: Course;
  courseList: Course[] = [];
  schools: NewSchools[]=[]
  courseListBack: Course[] = [];
  classModalRef: BsModalRef;
  searchClass: string;
  showInactive = false;
  showInActiveSection = false;
  isSchool = false;
  newSchool:any;
  takeData: any;
  uploadedImage: File;
  image: string;
  isEditButton: boolean = true;

  constructor(
    private modalService: BsModalService,
    private schoolService: SchoolService,
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private fb: FormBuilder,
    private themeHelper: ThemeHelpersService,
    private toastr: ToastrService,
    private router: Router
  ){



    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'school:type') {
          if (data[1] === false) {
              this.router.navigate(['/degree-department']);
          } else {

          }
      } else if (data[0] === 'update:class') {
         this.selectedCourse = data[1];
      }
  });
  }   
  ngOnInit() {
     this.schoolForm= this.fb.group({
        schoolName:['',],
        instituteType:['',],
        schoolCd:['',],
        educationBoard:['',],
        emailAddress1:['',],
        emailAddress2:['',],
        phoneNumber1:['',],
        phoneNumber2:['',],
        streetAddress:['',],
        cityNm:['',],
        district:['',],
        state:['',],
        postalCd:['',],
     })

    this.spinner.show();
    this.getProfileType();
    this.getCourses();
    this.getSchools()
    }
    getProfileType() {
      this.schoolService.getSchoolProfileType().subscribe((response) => {
          this.isSchool = response.type === Type.school ? true : false;
      });
  }

  getCourses() {
      this.showInActiveSection = false;
      this.schoolService.getCourses(this.showInactive).subscribe((response) => {
          this.spinner.hide();
          this.courseList = [...response];
          this.courseListBack = [...response];
          if (this.selectedCourse) {
              this.selectedCourse = this.courseList.find((x) => x.courseId === this.selectedCourse.courseId);
          }
      }, err => {
          this.spinner.hide();
          if (err.status === 406) {
              this.courseList = [];
              this.courseListBack = [];
          }
      });
  }

  getSchools(){
    
       this.schoolService.getSchoolBranches().subscribe((res:any)=>{
            res.forEach(element => {
                this.schools.push(element)
            });
       })

  }
  save(){}

  private initialClassModal(initialState) {
      this.classModalRef = this.modalService.show(BranchPopupComponent, { initialState, class: "modal-xl", backdrop: 'static' });
      this.classModalRef.content.onClose.subscribe((result) => {
          if (result) {
              this.getSchools()
              setTimeout(()=> {
                  this.getSections(this.selectedCourse);
              }, 300);
          }
      });
  }

  addClass() {
      const initialState = {
          classData: {},
          isSchool: this.isSchool
      };
      this.initialClassModal(initialState);
  }

  editClassFromList(data:any) {
     const initialState = {
          classData: { ...data },
          isSchool: this.isSchool
      };
      this.initialClassModal(initialState);
  }

  // editClass() {
  //     const selectedCourse: any = { ...this.selectedCourse };
  //     selectedCourse.isActive = this.selectedCourse.isActive ? "Y" : "N";
  //     this.schoolService.updateClassroom(selectedCourse).subscribe((result) => {
  //         if (result) {
  //             this.getCourses();
  //         }
  //     });
  // }

  searchSelectionEvent() {
      if (this.searchClass && this.searchClass !== "") {
          this.courseList = this.courseListBack.filter((x) =>
              x.courseName.toLocaleLowerCase().match(this.searchClass.toLocaleLowerCase())
          );
      } else {
          this.courseList = [...this.courseListBack];
      }

      this.selectedCourse = null;
  }

  addeditSection(data?: NewSchools) {
    console.log(data)
      const initialState = {
          classData: { ...this.selectedCourse, isSchool: this.isSchool },
          sectionData: { ...data },
          isSchool: this.isSchool
      };
     
      this.classModalRef = this.modalService.show(BranchPopupComponent, { initialState });
      this.classModalRef.content.onClose.subscribe((result) => {
          if (result) {
              this.spinner.show();
              this.getSections(this.selectedCourse);
          }
      });
  }

  deleteClassroom(data: any) {
      this.spinner.show();
      this.schoolService.deleteClassroom(data.courseId).subscribe((deleteRes) => {
          this.toastr.success('Request has been submitted successfully.','Success');
          this.spinner.hide();
          this.getCourses();
      }, error => {
          this.spinner.hide();
          if (error.status === 400) {
              this.toastr.error(error['error'].message, 'Error');
          }
      });
  }

  deleteSection(data: any) {
      this.spinner.show();
      this.schoolService.deleteSection(data.classroomId).subscribe((deleteRes) => {
          this.toastr.success('Request has been submitted successfully.','Success');
          this.spinner.hide();
          this.getSections(this.selectedCourse);
      }, error => {
          this.spinner.hide();
          if (error.status === 400) {
              this.toastr.error(error['error'].message, 'Error');
          }
      });
  }

  classDrop(event: CdkDragDrop<string[]>) {
      // console.log(this.courseList[event.previousIndex]);
      // console.log(this.courseList[event.currentIndex]);
      // return;
      const data: Course = { ...this.courseList[event.previousIndex] };
      const dataCurrent: Course = { ...this.courseList[event.currentIndex] };
      this.schoolService.changeCourseOrder(data.courseId, data.displayOrder, dataCurrent.displayOrder).subscribe((res) => {
          console.log(res);
      });
      moveItemInArray(this.courseList, event.previousIndex, event.currentIndex);
  }

  sectionDrop(event: CdkDragDrop<string[]>) {
      const data: Classroom = { ...this.selectedCourse.classroomsList[event.previousIndex] };
      this.schoolService.changeSectionOrder(data.courseId, data.classroomId, event.previousIndex + 1, event.currentIndex + 1).subscribe((res) => {
          console.log(res);
      });
      moveItemInArray(this.selectedCourse.classroomsList, event.previousIndex, event.currentIndex);
  }

  getSections(course: Course) {
    this.takeData=course
    console.log(this.takeData)
    this.schoolForm.controls['schoolName'].setValue(this.takeData.schoolName)
    this.schoolForm.controls['instituteType'].setValue(this.takeData.instituteType)
    this.schoolForm.controls['schoolCd'].setValue(this.takeData.schoolCd)
    this.schoolForm.controls['educationBoard'].setValue(this.takeData.educationBoard)
    this.schoolForm.controls['emailAddress1'].setValue(this.takeData.emailAddress1)
    this.schoolForm.controls['emailAddress2'].setValue(this.takeData.emailAddress2)
    this.schoolForm.controls['phoneNumber1'].setValue(this.takeData.phoneNumber1)
    this.schoolForm.controls['phoneNumber2'].setValue(this.takeData.phoneNumber2)
    this.schoolForm.controls['streetAddress'].setValue(this.takeData.streetAddress)
    this.schoolForm.controls['cityNm'].setValue(this.takeData.cityNm)
    this.schoolForm.controls['postalCd'].setValue(this.takeData.postalCd)
    this.schoolForm.controls['district'].setValue(this.takeData.district)
    this.schoolForm.controls['state'].setValue(this.takeData.state)
    console.log(this.takeData)
    this.selectedCourse = course;
    this.spinner.show();
    this.schoolService.getSection(this.showInActiveSection, this.selectedCourse?.courseId).subscribe((response) => {
        this.spinner.hide();
        this.selectedCourse.classroomsList = [...response];
    }, error => {
        this.spinner.hide();
        if (error.status == 406) {
            this.selectedCourse.classroomsList = [];
        }
    });
} 

  securityRights(group: string) {
      return this.roleService.securityRights(group);
  }
  uploadedFile(file: File) {
    this.uploadedImage = file;
}
disableEnableFormControl() {
    for (const key in this.schoolForm.controls) {
        if (Object.prototype.hasOwnProperty.call(this.schoolForm.controls, key)) {
            const element = this.schoolForm.controls[key];
            if (this.isEdit) {
                element.enable();
            } else {
                element.disable();
            }
        }
    }
}
    
}
