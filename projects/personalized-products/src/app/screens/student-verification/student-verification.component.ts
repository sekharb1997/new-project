import { Component, OnInit, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService } from 'projects/common/src/lib';
import { PersonalizedProductsService } from '../../core';
import { SelectionType } from '@swimlane/ngx-datatable';
import Swal from 'sweetalert2';
import { Images } from 'projects/personalized-products/src/app/core/constant';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { EditStudentDetails } from './edit-student-details/edit-student-details.component';
import { LookupCategory } from 'models';
import { EditEmployeeDetails } from './edit-employee-details/edit-employee-details.component';
@Component({
  selector: 'student-verification',
  templateUrl: './student-verification.component.html',
  styleUrls: ['./student-verification.component.scss']
})
export class StudentVerificationComponent implements OnInit {
  newClassroomIdList: any = [];
  @ViewChild('studentVerificationTable') table: any;
  studentsData: any = [];
  selected: any[] = [];
  loading: boolean;
  SelectionType = SelectionType;
  isSubmitted: boolean = false;
  itemModalRef: BsModalRef;
  profileTypes = ['Student', 'Employee'];
  profileType: any = 'Student';
  departmentOptions: any = [];
  department: any;

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private productService: PersonalizedProductsService,
    private modalService: BsModalService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getDepartmentOptions();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  newClassroomChanged(event) {

  }

  getDepartmentOptions() {
    this.productService.getDepartments().subscribe((x) => {
      if(x && x.length > 0) {
        x.forEach(element => {
          this.departmentOptions.push({
            value: element
          })
        });
      }
      this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  submit() {
    this.selected = [];
    this.isSubmitted = true;
    if (this.profileType === 'Student') {
      this.getStudentsByClassroomListAndVerificationStatus();
    } else if (this.profileType === 'Employee') {
      this.getEmployeeByDepartmentListAndVerificationStatus();
    }
  }

  verifyStudents() {
    console.log('selected ' + JSON.stringify(this.selected))
    const studentProfileIds = this.selected.map((student) => student.studentProfileId);
    this.productService.verifyStudents(studentProfileIds).subscribe(() => {

      Swal.fire({
        title: `Success`,
        text: "Students Verified successfully",
        icon: 'success',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Ok',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.spinner.show();
          this.getStudentsByClassroomListAndVerificationStatus();
        }
      });
    });
  }

  verifyEmployees() {
    console.log('selected ' + JSON.stringify(this.selected))
    const employeeProfileIds = this.selected.map((employee) => employee.employeeProfileId);
    this.productService.verifyEmployees(employeeProfileIds).subscribe(() => {

      Swal.fire({
        title: `Success`,
        text: "Employees Verified successfully",
        icon: 'success',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Ok',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.spinner.show();
          this.getEmployeeByDepartmentListAndVerificationStatus();
        }
      });
    });
  }

  onSelect({ selected }) {
    console.log('dsfds ' + JSON.stringify(selected
    ))
    this.selected = selected;
  }

  getStudentsByClassroomListAndVerificationStatus() {
    this.loading = true;
    this.spinner.show();
    this.productService.getStudentsByClassroomListAndVerificationStatus(this.newClassroomIdList, 'N').subscribe((response) => {
      this.loading = false;
      this.spinner.hide();
      this.studentsData = response;
      this.mapStudentImage();
      console.log('sd ' + JSON.stringify(this.studentsData))
    }, (error) => {
      if (error.status == 406) {
        this.studentsData = [];
        this.spinner.hide();
      }
    })
  }

  getEmployeeByDepartmentListAndVerificationStatus() {
    this.loading = true;
    this.spinner.show();
    this.productService.getEmployeeByDepartmentListAndVerificationStatus(this.department, 'N').subscribe((response) => {
      this.loading = false;
      this.spinner.hide();
      this.studentsData = response;
      this.mapEmployeeImage();
      console.log('sd ' + JSON.stringify(this.studentsData))
    }, (error) => {
      if (error.status == 406) {
        this.studentsData = [];
        this.spinner.hide();
      }
    })
  }

  mapStudentImage() {
    const studentImages: any[] = JSON.parse(sessionStorage.getItem('studentImages'));
    console.log('studentImages get' + studentImages);
    if(this.studentsData && this.studentsData.length > 0) {
      this.studentsData.forEach((student) => {
        console.log('student ' + student.studentProfileId)
        if(studentImages) {
          const filter = studentImages.filter(image => image['name'].startsWith(student.studentProfileId));
          console.log('filtered list ' + JSON.stringify(filter))
          if (filter && filter.length > 0) {
            student['imageUrl'] = filter[0].url;
          }
          else {
            student['imageUrl'] = Images.user;
          }
        }
      });
    }
    console.log(' studentsData la ' + JSON.stringify(this.studentsData))
  }

  mapEmployeeImage() {
    const employeeImages: any[] = JSON.parse(sessionStorage.getItem('employeeImages'));
    console.log('studentImages get' + employeeImages);
    if(this.studentsData && this.studentsData.length > 0) {
      this.studentsData.forEach((student) => {
        console.log('student ' + student.employeeProfileId)
        if(employeeImages) {
          const filter = employeeImages.filter(image => image['name'].startsWith(student.employeeProfileId));
          console.log('filtered list ' + JSON.stringify(filter))
          if (filter && filter.length > 0) {
            student['imageUrl'] = filter[0].url;
          }
          else {
            student['imageUrl'] = Images.user;
          }
        }
      });
    }
    console.log(' studentsData la ' + JSON.stringify(this.studentsData))
  }

  editStudentDetails(rowIndex) {
    const initialState = {
      studentData: this.studentsData[rowIndex],
    };
    this.itemModalRef = this.modalService.show(EditStudentDetails, { initialState, class: "modal-lg", backdrop: "static" });
    this.itemModalRef.content.onClose.subscribe((response) => {
      this.getStudentsByClassroomListAndVerificationStatus();
    })

  }

  editEmployeeDetails(rowIndex) {
    const initialState = {
      studentData: this.studentsData[rowIndex],
    };
    this.itemModalRef = this.modalService.show(EditEmployeeDetails, { initialState, class: "modal-lg", backdrop: "static" });
    this.itemModalRef.content.onClose.subscribe((response) => {
      this.getEmployeeByDepartmentListAndVerificationStatus();
    })

  }

}
