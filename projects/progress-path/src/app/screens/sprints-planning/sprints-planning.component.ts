import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService, UploadService } from 'projects/common/src/lib';
import { ProgressPathService } from '../../core/service/progress-path.service';
import { CommonConstant, Images } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from "@angular/cdk/drag-drop";
import { StartSprintComponent } from './start-sprint/start-sprint.component';
import { ViewTaskInfoComponent } from '../../components/view-task-info/view-task-info.component';

@Component({
  selector: 'app-sprints-planning',
  templateUrl: './sprints-planning.component.html',
  styleUrls: ['./sprints-planning.component.scss']
})
export class SprintsPlanningComponent implements OnInit {
  oneAtATime = true;
  AddTaskModal: BsModalRef;
  customClass = 'customClass';
  departmentOptions: any = [];
  department: any;
  connectedTo: any = [];
  sprintData: any = [];
  backlogSprintData: any = [];
  totalBackLogs: number;
  sprintModalRef: BsModalRef;

  searchString: string;
  total: number;
  searchDataList: any = [];
  searchInput: any;
  isSearch = false;

  constructor(
    private progressPathService: ProgressPathService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService,
    private uploadService: UploadService,
    private toaster: ToastrService,
    private modalService: BsModalService,
    private cd: ChangeDetectorRef) { }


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
    this.getAllSprintTasks();
    this.getAllBacklogSprintTasks();
  }

  getAllBacklogSprintTasks() {
    this.spinner.show();
    this.progressPathService.getAllBacklogSprintTasks(this.department).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.backlogSprintData = res;
        this.totalBackLogs = this.backlogSprintData.length;
        if (this.backlogSprintData && this.backlogSprintData.length > 0) {
          this.backlogSprintData.forEach((ele) => {
            if (ele.title && ele.title.length > 30) {
              ele.sliced = true;
            }
            const params = {
              module: 'Employees',
              fileName: ele.assignedEmpId
            };
            this.uploadService.getDocument(params).subscribe(res => {
              if (res && res.URL) {
                ele['assignedToImage'] = res.URL;
              } else {
                ele['assignedToImage'] = Images.user;
              }
            }, err => {
              ele['assignedToImage'] = Images.user;
            });
          });
        }
      } else {
        this.backlogSprintData = [];
      }
    }, err => {
      this.spinner.hide();
      this.backlogSprintData = [];
    });
  }

  getAllSprintTasks() {
    this.spinner.show();
    this.progressPathService.getAllSprintTasks(this.department).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.sprintData = res;
        if (this.sprintData && this.sprintData.length > 0) {
          this.sprintData.forEach((item) => {
            for (let t of item.tasksBySprint) {
              this.connectedTo.push(t.taskId);
            };
            item.tasksBySprint.forEach(ele => {
              if (ele.title && ele.title.length > 30) {
                ele.sliced = true;
              }
              const params = {
                module: 'Employees',
                fileName: ele.assignedEmpId
              };
              this.uploadService.getDocument(params).subscribe(res => {
                if (res && res.URL) {
                  ele['assignedToImage'] = res.URL;
                } else {
                  ele['assignedToImage'] = Images.user;
                }
              }, err => {
                ele['assignedToImage'] = Images.user;
              });
            })
          });
        }
      } else {
        this.sprintData = [];
      }
    }, err => {
      this.spinner.hide();
      this.sprintData = [];
    });
  }

  getEmployeeLogo(employeeId) {
    const params = {
      module: 'Employees',
      fileName: employeeId
    };
    this.uploadService.getDocument(params).subscribe(res => {
      if (res && res.URL) {
        return res.URL;
      } else {
        return Images.user;
      }
    });
  }

  sprintTaskDrop(event: CdkDragDrop<string[]>, type: any) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      if (type === 'backlog') {
        const currentSprint = this.sprintData.filter(ele => ele.sprintId == event.previousContainer.id);
        this.moveFromActiveToBacklog(currentSprint[0].tasksBySprint[event.previousIndex].taskId);
      } else if (type === 'active') {
        const task = this.backlogSprintData[event.previousIndex];
        if(!task.assignedTo && !task.timeEstimateHours){
          this.toaster.error(`Task #${task.taskId} is not Assigned & Estimated`);
          return;
        }
        if(!task.assignedTo){
          this.toaster.error(`Task #${task.taskId} is not Assigned`);
          return;
        }
        if(!task.timeEstimateHours){
          this.toaster.error(`Task #${task.taskId} is not Esimated`);
          return;
        }
        console.log(this.backlogSprintData[event.previousIndex]);
        this.moveFromBacklogToActive(this.backlogSprintData[event.previousIndex].taskId, event.container.id);
      }
      transferArrayItem(event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex);
    }
  }

  moveFromBacklogToActive(taskId, sprintId) {
    this.spinner.show();
    this.progressPathService.moveFromBacklogToActive(taskId, sprintId).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.submit();
      }
    }, err => {
      this.spinner.hide();
    });
  }

  moveFromActiveToBacklog(taskId) {
    this.spinner.show();
    this.progressPathService.moveFromActiveToBacklog(taskId).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.submit();
      }
    }, err => {
      this.spinner.hide();
    });
  }

  startSprint(sprint) {
    let initialState = {
      sprintData: sprint,
      department: this.department
    };

    this.sprintModalRef = this.modalService.show(StartSprintComponent, { initialState, class: "modal-lg", backdrop: 'static' });
    this.sprintModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  viewTask(rowIndex, type) {
    console.log('item' + JSON.stringify(this.sprintData))
    let initialState;
    if (type == 'backlog') {
      initialState = { taskInfo: this.backlogSprintData[rowIndex] };
    }
    else {
      initialState = { taskInfo: this.sprintData.tasksBySprint[rowIndex] }
    }
    this.AddTaskModal = this.modalService.show(ViewTaskInfoComponent, { initialState, class: "modal-xl", backdrop: 'static', });
  }

  viewSprintTask(rowIndex, type) {
    console.log('item' + JSON.stringify(type))
    let initialState;


    initialState = { taskInfo: type[rowIndex] }

    this.AddTaskModal = this.modalService.show(ViewTaskInfoComponent, { initialState, class: "modal-xl", backdrop: 'static', });
  }

  getSearchString(event) {
    this.searchString = event;
    if (this.searchString) {
      this.spinner.show();
      this.progressPathService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res1 => {
        if (res1) {
          this.progressPathService.searchSprintPlanningBacklog(this.searchString, res1['department']).subscribe(result => {
            this.spinner.hide();
            if (result) {
              this.backlogSprintData = result;
              this.totalBackLogs = this.backlogSprintData.length;
              if (this.backlogSprintData && this.backlogSprintData.length > 0) {
                this.backlogSprintData.forEach((ele) => {
                  if (ele.title && ele.title.length > 30) {
                    ele.sliced = true;
                  }
                  const params = {
                    module: 'Employees',
                    fileName: ele.assignedEmpId
                  };
                  this.uploadService.getDocument(params).subscribe(res => {
                    if (res && res.URL) {
                      ele['assignedToImage'] = res.URL;
                    } else {
                      ele['assignedToImage'] = Images.user;
                    }
                  }, err => {
                    ele['assignedToImage'] = Images.user;
                  });
                });
              }
              this.cd.detectChanges();
            } else {
              this.backlogSprintData = [];
            }
          }, (error) => {
            this.spinner.hide();
            if (error['error'].status == '406') {
              this.searchDataList = [];
              this.total = 0;
            }
          });

          this.progressPathService.searchSprintPlanningCurrent(this.searchString, res1['department']).subscribe(result1 => {
            this.spinner.hide();
            if (result1) {
              this.sprintData = result1;
              if (this.sprintData && this.sprintData.length > 0) {
                this.sprintData.forEach((item) => {
                  for (let t of item.tasksBySprint) {
                    this.connectedTo.push(t.taskId);
                  };
                  item.tasksBySprint.forEach(ele => {
                    if (ele.title && ele.title.length > 30) {
                      ele.sliced = true;
                    }
                    const params = {
                      module: 'Employees',
                      fileName: ele.assignedEmpId
                    };
                    this.uploadService.getDocument(params).subscribe(res => {
                      if (res && res.URL) {
                        ele['assignedToImage'] = res.URL;
                      } else {
                        ele['assignedToImage'] = Images.user;
                      }
                    }, err => {
                      ele['assignedToImage'] = Images.user;
                    });
                  })
                });
              }
              this.cd.detectChanges();
            } else {
              this.sprintData = [];
            }
          }, (error) => {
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
    this.progressPathService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res1 => {
      if (res1) {
        this.progressPathService.advanceSprintPlanningBacklogSearchFilter(res1['department'], this.searchInput).subscribe((result) => {
          this.spinner.hide();
          if (result) {
            this.backlogSprintData = result;
            this.totalBackLogs = this.backlogSprintData.length;
            if (this.backlogSprintData && this.backlogSprintData.length > 0) {
              this.backlogSprintData.forEach((ele) => {
                if (ele.title && ele.title.length > 30) {
                  ele.sliced = true;
                }
                const params = {
                  module: 'Employees',
                  fileName: ele.assignedEmpId
                };
                this.uploadService.getDocument(params).subscribe(res => {
                  if (res && res.URL) {
                    ele['assignedToImage'] = res.URL;
                  } else {
                    ele['assignedToImage'] = Images.user;
                  }
                }, err => {
                  ele['assignedToImage'] = Images.user;
                });
              });
            }
            this.cd.detectChanges();
          } else {
            this.backlogSprintData = [];
          }
        }, (error) => {
          // this.loading = false;
          this.spinner.hide();
          if (error['error'].status == '404') {
            this.searchDataList = [];
            this.total = 0;
          }
        });

        this.progressPathService.advanceSprintPlanningCurrentSearchFilter(res1['department'], this.searchInput).subscribe((result1) => {
          this.spinner.hide();
          if (result1) {
            this.sprintData = result1;
            if (this.sprintData && this.sprintData.length > 0) {
              this.sprintData.forEach((item) => {
                for (let t of item.tasksBySprint) {
                  this.connectedTo.push(t.taskId);
                };
                item.tasksBySprint.forEach(ele => {
                  if (ele.title && ele.title.length > 30) {
                    ele.sliced = true;
                  }
                  const params = {
                    module: 'Employees',
                    fileName: ele.assignedEmpId
                  };
                  this.uploadService.getDocument(params).subscribe(res => {
                    if (res && res.URL) {
                      ele['assignedToImage'] = res.URL;
                    } else {
                      ele['assignedToImage'] = Images.user;
                    }
                  }, err => {
                    ele['assignedToImage'] = Images.user;
                  });
                })
              });
            }
            this.cd.detectChanges();
          } else {
            this.sprintData = [];
          }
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
}
