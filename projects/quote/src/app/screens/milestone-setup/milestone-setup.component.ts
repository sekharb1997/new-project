import { Component, OnInit } from '@angular/core';
import { AddEditMilestoneComponent } from '../../shared/components/add-edit-milestone/add-edit-milestone.component';
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from '../../core/service/quote.service';
import { MileStone } from 'projects/model/milestone';
import { AddEditNotificationComponent } from '../../shared/components/add-edit-notification/add-edit-notification.component';
import { AddEditTasksComponent } from '../../shared/components/add-edit-tasks/add-edit-tasks.component';
import { NgxSpinnerService } from "ngx-spinner";
import { Notfications } from 'projects/model/notifications';
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { mileTasks } from 'projects/model/mileTask';
import { ToastrService } from "ngx-toastr";
import { DefaultDateOption, MessageService, ThemeHelpersService } from "projects/common/src/public-api";

@Component({
  selector: 'app-milestone-setup',
  templateUrl: './milestone-setup.component.html',
  styleUrls: ['./milestone-setup.component.scss']
})
export class MilestoneSetupComponent implements OnInit {
  mileStoneData: MileStone
  selectedCourse:any;
  selectedMileStone: Notfications
  mileTasks: mileTasks
  searchClass:string="";
  showInactive:any;
  courseList:any;
  classModalRef: BsModalRef;
  notifications: any;
  tasks:any;
  selectedId: any

  constructor(private modalService: BsModalService,
    public quoteService: QuoteService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    public themeHelper: ThemeHelpersService,
    ) {

      this.themeHelper.listen().subscribe(data => {
       if(data[0]=='updatedMile'){
        this.getMileStones()
       }
       if(data[0]=='updategetList'){
        this.getNotifications(this.selectedCourse)
       }
       if(data[0]=='updategetTask'){
        this.getTasks(this.selectedCourse)
       }
    });
     }

  ngOnInit(): void {
    this.getMileStones()
  }

 

  addMilestone(){
    const initialState = {
      mileData: {},
  };
  this.initialClassModal(initialState);
  }

  editMileStone(data?:MileStone){
    const initialState = {
      mileData: { ...data },
  };
  this.classModalRef = this.modalService.show(AddEditMilestoneComponent, { initialState });
  }

  deleteMileStone(data: any){
    this.spinner.show();
        this.quoteService.deleteMileStone(data.id).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.getMileStones()
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });



  }

  deletNotification(data:any){
    //this.toastr.success('Request has been submitted successfully.','Success');
    this.quoteService.deleteNotification(data.id).subscribe((deleteRes) => {
        this.toastr.success('Request has been submitted successfully.','Success');
        this.spinner.hide();
        this.getNotifications(this.selectedCourse)
    }, error => {
        this.spinner.hide();
        if (error.status === 400) {
            this.toastr.error(error['error'].message, 'Error');
        }
    });
  }

  private initialClassModal(initialState) {
    this.classModalRef = this.modalService.show(AddEditMilestoneComponent, { initialState });
    // this.classModalRef.content.onClose.subscribe((result) => {
    //     if (result) {
    //         this.getCourses();
    //         setTimeout(()=> {
    //             // this.getSections(this.selectedCourse);
    //         }, 300);
    //     }
    // });
}
  getMileStones(){
    this.quoteService.getMileStone().subscribe((res:any)=>{
      this.courseList=res
      console.log(this.courseList)
    })
  }


  getNotifications(notification:Notfications){
    this.selectedCourse=notification
    this.spinner.show();
    this.quoteService.getAllNotifications(this.selectedCourse.id).subscribe((response) => {
      this.spinner.hide();
      this.notifications=response
  }, error => {
      this.spinner.hide();
      if (error.status == 406) {
        this.notifications = [];
      }
  });

 }

 getTasks(task:mileTasks){
  this.selectedCourse=task
  this.spinner.show();
  this.quoteService.getAllTasks(this.selectedCourse.id).subscribe((response) => {
    this.spinner.hide();
    this.tasks=response
}, error => {
    this.spinner.hide();
    if (error.status == 406) {
      this.tasks = [];
    }
});
 }

  mileDrop(event: CdkDragDrop<string[]>){
   const data: MileStone = { ...this.courseList[event.previousIndex] };
   const dataCurrent: MileStone = { ...this.courseList[event.currentIndex] };
  this.quoteService.changeOrder(data.displayOrder, dataCurrent.displayOrder).subscribe((res) => {
        console.log("karthik",res);
    });
    moveItemInArray(this.courseList, event.previousIndex, event.currentIndex);
  }

  sectionDrop(data:any){

  }  
 
  addNotification(){
    const initialState = {
      mileNotification: {},
      milestoneId: this.selectedCourse.id
  };

  this.classModalRef = this.modalService.show(AddEditNotificationComponent, { initialState,class: "modal-lg",backdrop: 'static'  },);
  }
 

  editNotification(notification:Notfications){
    const initialState = {
      mileNotification: {...notification},
      milestoneId: this.selectedCourse.id
  };
  this.classModalRef = this.modalService.show(AddEditNotificationComponent, { initialState,class: "modal-lg",backdrop: 'static'  });
  }



  // addEditNotification(data?:Notification){
  //   const initialState={
  //     mileNotification: {...data},
  //     milestoneId: this.selectedCourse.id
  //   };
  //   console.log(initialState)
  //    this.classModalRef = this.modalService.show(AddEditNotificationComponent, { initialState,class: "modal-lg",backdrop: 'static'  });
  // }

  addTask(){
    const initialState = {
      mileTasks: {},
      milestoneId: this.selectedCourse.id
  };
  this.classModalRef = this.modalService.show(AddEditTasksComponent, { initialState });
  }
  editTask(task:mileTasks){
    const initialState = {
      mileTasks: {...task},
      milestoneId: this.selectedCourse.id
  };
  console.log(initialState)
  this.classModalRef = this.modalService.show(AddEditTasksComponent, { initialState });
  }
  
  deletTask(data: any) {
    this.toastr.success('Request has been submitted successfully.','Success');
    this.quoteService.deleteTask(data.id).subscribe((deleteRes) => {
      this.toastr.success('Request has been submitted successfully.','Success');
        this.spinner.hide();
        this.getTasks(this.selectedCourse)
    }, error => {
        this.spinner.hide();
        if (error.status === 400) {
            this.toastr.error(error['error'].message, 'Error');
        }
    });
}
}
