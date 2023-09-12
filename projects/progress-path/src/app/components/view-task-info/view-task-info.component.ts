import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { EmployeeService, Images } from "@hr-core";
import { Input } from "hammerjs";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AddEditTaskComponent } from "../add-task/add-edit-task.component";

@Component({
    templateUrl: "./view-task-info.component.html",
    styleUrls: ["view-task-info.component.scss"],
})

export class ViewTaskInfoComponent implements OnInit{
    
    AddTaskModal: BsModalRef;
    taskInfo:any;


    ViewTaskForm: FormGroup;
    employees: any;



    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private modalService: BsModalService)
    {

    }
    ngOnInit(): void {
       this.createForm();
       this.getAllEmployees();

    }
    
    createForm()
    {
        this.ViewTaskForm = this.formBuilder.group({

        })
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
       
        this.bsModalRef.hide();
    }

    save(modal)
    {

    }

    getAllEmployees()
    {
        this.employeeService.getAllEmployees().subscribe(res => {
            if (res) {
                this.employees = res;
                this.employees.forEach(emp => {
                    if(emp.employeeProfileId == this.taskInfo.createdById)
                    {
                        console.log("matched")
                        this.taskInfo.createdBy = emp.fullName;
                        const employeeImages: any[] = JSON.parse(sessionStorage.getItem('employeeImages'));
                        if(employeeImages) {
                          const filter = employeeImages.filter(image => image['name'].startsWith(emp.employeeProfileId));
                          console.log('filtered list ' + JSON.stringify(filter))
                          if (filter && filter.length > 0) {
                            this.taskInfo['createdByImageUrl'] = filter[0].url;
                          }
                          else {
                            this.taskInfo['createdByImageUrl'] = Images.user;
                          }
                        }
                    
                    }
                })
            }
        }, error => {
        })
    }

    editTask()
    {
        this.bsModalRef.hide();
        console.log("b4 "+JSON.stringify(this.taskInfo))
        const initialState = { taskInfo:this.taskInfo,
            isEdit: true};
        this.AddTaskModal = this.modalService.show(AddEditTaskComponent, {initialState, class:"modal-xl",backdrop:'static', });
    }
}