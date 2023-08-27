import { Component, OnInit } from '@angular/core';
import { JLane, MOCK_LANES } from "../shared/card-model";
import { ProtrackService } from '../core/service/protrack.service';
import { EmployeeService } from '@hr-core';
import { Images } from '../core/constant';
import { ProgressPathService } from '../core/service/progress-path.service';
import { AddEditTaskComponent } from './add-task/add-edit-task.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'proboard',
  templateUrl: './pro-board.component.html',
  styleUrls: ['./pro-board.component.scss']
})
export class ProBoardComponent implements OnInit {
  showAllUsers: boolean = false;
  searchText='';
  
  lanes: any;
  isBlue: boolean = false;
  myTask: any = true;
  AddTaskModal: BsModalRef;
  modalRef: BsModalRef;
  department : String;
  

  constructor(private proserv:ProtrackService,
              private hrService:EmployeeService,
              private progressService:ProgressPathService,
              private modalService: BsModalService) { }

  ngOnInit() {
    
    this.getDepartment();
    this.getTaskDefinationData();
    this.findCards();
  }


  

  toggleColor() {
    this.isBlue = !this.isBlue;
  }

  toggleUsers() {
    this.showAllUsers = !this.showAllUsers;
    
  }


  getTaskDefinationData()
  {
    console.log(" inisid e task");
    const employeeId = sessionStorage.getItem("employeeId");
    this.proserv.getUsersData(employeeId).subscribe((res)=>{
      
      this.lanes = Object.keys(res).map(key => {
        return {
            status: key,
            value: res[key]
        }
    })
    console.log(" this lanes "+JSON.stringify(this.lanes))
  });
    
  }

  findCards(){
    this.proserv.SearchTasks().subscribe((res)=>{
      console.log(res, 'find cards')
    })
  }
  
  switchBoard()
  {
    this.myTask = !this.myTask;
    const employeeId = sessionStorage.getItem("employeeId");
    if(!this.myTask)
    {
      
         this.progressService.getTaskDefByDeptName(this.department).subscribe((res) => {
          this.lanes = Object.keys(res).map(key => {
            return {
                status: key,
                value: res[key]
            }
         })
      })
    }
    else
    {
      const employeeId = sessionStorage.getItem("employeeId");
      this.proserv.getUsersData(employeeId).subscribe((res)=>{
        
        this.lanes = Object.keys(res).map(key => {
          return {
              status: key,
              value: res[key]
          }
      });
    });
    }
  }

  getDepartment()
  {
    const employeeId = sessionStorage.getItem("employeeId");
    this.progressService.getEmployeeInfo(employeeId).subscribe((res )=>{
      this.department = res.department;
    });
  }

  addTask()
  {
    const initialState = {};
    this.AddTaskModal = this.modalService.show(AddEditTaskComponent, {initialState, class:"modal-xl" });
  }

  searchData(event)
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


  
}
