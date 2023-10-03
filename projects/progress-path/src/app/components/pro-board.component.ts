import { Component, OnInit } from '@angular/core';
import { JLane, MOCK_LANES } from "../shared/card-model";
import { ProtrackService } from '../core/service/protrack.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ProgressPathService } from '../core/service/progress-path.service';
import { CommonConstant } from '../core';
import { EmployeeService } from '@hr-core';
import { Images } from '../core/constant';
import { AddEditTaskComponent } from './add-task/add-edit-task.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FinishSprintComponent } from './finish-sprint/finish-sprint.component';


@Component({
  selector: 'proboard',
  templateUrl: './pro-board.component.html',
  styleUrls: ['./pro-board.component.scss']
})
export class ProBoardComponent implements OnInit {
  showAllUsers: boolean = false;
  searchText = '';


  lanes: any;
  isBlue: boolean = false;
  myTask: any = true;

  searchString: string;
  total: number;
  searchDataList: any = [];
  searchInput: any;
  isSearch = false;


  AddTaskModal: BsModalRef;
  modalRef: BsModalRef;
  department: String;
  sprintModalRef: BsModalRef;
  sprintData: any = {};
  statusList : any =[];

  constructor(private proserv: ProtrackService,
    private hrService: EmployeeService,
    private progressService: ProgressPathService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService) { }

  ngOnInit() {
    this.getDepartment();    
    this.getStatusByDepatment();
    
    this.getActiveSprint();
  }

  toggleColor() {
    this.isBlue = !this.isBlue;
  }

  toggleUsers() {
    this.showAllUsers = !this.showAllUsers;
  }


  getStatusByDepatment()
  {
    console.log("department "+this.department);
    this.progressService.getStatusByDepatment(this.department).subscribe((res) => {
        this.statusList =res;
        window.sessionStorage.setItem("Department Status",JSON.stringify(res));
        this.getTaskDefinationData();
    })
  }
  getTaskDefinationData() {
    console.log(" inisid e task");
    const employeeId = sessionStorage.getItem("employeeId");
    
    this.proserv.getUsersData(employeeId).subscribe((res) => {

      this.lanes = Object.keys(res).map((key, index) => {
        let statusId;
        console.log("ss "+JSON.stringify(this.statusList))
        this.statusList.forEach( st => {
          console.log(" st.statusCd "+st.statusCd+" key "+key)
          if(st.statusCd == key)
          {
            statusId = st.statusId;
          }
        });
        console.log(" statusId "+statusId)
        return {
          statusId :statusId,
          status: key,
          value: res[key],
          count: res[key].length,
        }
      })
      console.log(" this lanes " + JSON.stringify(this.lanes))
    });
  }

  switchBoard() {
    this.myTask = !this.myTask;
    const employeeId = sessionStorage.getItem("employeeId");
    if (!this.myTask) {

      this.progressService.getTaskDefByDeptName(this.department).subscribe((res) => {
        let statusId;
        this.lanes = Object.keys(res).map(key => {
          this.statusList.forEach( st => {
            if(st.statusCd == key)
            {
              statusId = st.statusId;
            }
          });
          console.log("status id "+statusId)
          return {
            statusId :statusId,
            status: key,
            value: res[key],
            count: res[key].length,
          }
        })
      })
    }
    else {
      const employeeId = sessionStorage.getItem("employeeId");
      this.proserv.getUsersData(employeeId).subscribe((res) => {

        this.lanes = Object.keys(res).map(key => {
          return {
            status: key,
            value: res[key]
          }
        });
      });
    }
  }

  getDepartment() {
    const employeeId = sessionStorage.getItem("employeeId");
    this.progressService.getEmployeeInfo(employeeId).subscribe((res) => {
      this.department = res.department;
      this.getStatusByDepatment();
    });
  }

  addTask() {
    const initialState = {};
    this.AddTaskModal = this.modalService.show(AddEditTaskComponent, { initialState, class: "modal-xl",backdrop:'static' });
    this.AddTaskModal.content.subscribe((result) => {
      if (result) {
        this.getStatusByDepatment();
    }
    });
  }

  /*  searchData(event)
    {
      console.log('eve '+event.keyCode)
      if(event.keyCode === 13)
      {
        this.progressService.searchTaskWithInputText(this.searchText, this.department).subscribe((res) => {
          this.lanes = Object.keys(res).map(key => {
            return {
                status: key,
                value: res[key]
            }
        })
      
        });
      }
    }
  */

  getSearchString(event) {
    this.searchString = event;
    console.log(" 171 "+JSON.stringify(this.searchString))
    if (this.searchString) {
      let statusId;
      this.lanes = Object.keys(this.searchString).map(key => {
        let statusId;
            this.statusList.forEach( st => {
              if(st.statusCd == key)
              {
                statusId = st.statusId;
              }
            });
        return {
          statusId: statusId,
          status: key,
          value: this.searchString[key],
          count: this.searchString[key].length,
        }
      })
      this.spinner.hide();
    } else {
      this.getTaskDefinationData();
    }
  }

  // onEnterSearch(event) {
  //   if (event.keyCode === 13) {
  //     this.searchEmployee();
  //   }
  // }

  searchEmployee() {
    if (this.searchString) {
      this.spinner.show();
      this.progressService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
        if (res) {
          this.proserv.search(this.searchString, res['department']).subscribe(result => {
            if (result) {
              this.lanes = Object.keys(result).map(key => {
                let statusId;
            this.statusList.forEach( st => {
              if(st.statusCd == key)
              {
                statusId = st.statusId;
              }
            });
                return {
                  statusId: statusId,
                  status: key,
                  value: result[key],
                  count:result[key].length,
                }
              })
              this.spinner.hide();
            }
          }, (error) => {
            console.log(error);
            this.spinner.hide();
            if (error['error'].status == '406') {
              this.searchDataList = [];
              this.total = 0;
            }
          });
        }
      });
    }
  }

  searchData(event, triggerOrigin?: string) {
    this.searchInput = event;
    this.isSearch = true;
    // this.loading = true;
    this.spinner.show();
    this.progressService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
      if (res) {
        this.proserv.advanceSearchFilter(res['department'], this.searchInput).subscribe((result) => {
          this.lanes = Object.keys(result).map(key => {
            let statusId;
            this.statusList.forEach( st => {
              if(st.statusCd == key)
              {
                statusId = st.statusId;
              }
            });
            return {
              statusId: statusId,
              status: key,
              value: result[key],
              count:result[key].length,
            }
          })
          this.spinner.hide();
        }, (error) => {
          // this.loading = false;
          this.spinner.hide();
          if (error['error'].status == '404') {
            this.searchDataList = [];
            this.total = 0;
          }
        });
      }
    });
  }

  getActiveSprint() {
    this.progressService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
      if (res) {
        this.progressService.getActiveSprint(res['department']).subscribe(data => {
          this.sprintData = data;
        }, err=> {
          this.sprintData = {};
        });
      }
    });
  }

  finishSprint() {
    let initialState = {
      sprintData: this.sprintData,
      department: this.department
    };

    this.sprintModalRef = this.modalService.show(FinishSprintComponent, { initialState, class: "modal-lg" });
    this.sprintModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.getTaskDefinationData();
      }
    });
  }

}