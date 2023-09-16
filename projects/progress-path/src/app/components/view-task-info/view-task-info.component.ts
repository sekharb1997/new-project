import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Input } from "hammerjs";
import { BsModalRef } from "ngx-bootstrap/modal";
import { ProtrackService } from "../../core/service/protrack.service";
import { th } from "date-fns/locale";
import { Comment } from "./commentModel";

@Component({
    templateUrl: "./view-task-info.component.html",
    styleUrls: ["view-task-info.component.scss"],
})

export class ViewTaskInfoComponent implements OnInit{
    HistoryComm = [];
    comments=[];
    taskInfo:any;
    newComment: Comment = {
        taskId: 1, // You can generate IDs on the server
        comment: '',
      };


    ViewTaskForm: FormGroup;
    reorderable: boolean = true;
    loadingIndicator: boolean = true;
    view = 'comment';
    
    
 
//    rows = [
//      { name: 'Austin', gender: 'Male', company: 'Swimlane',ompany: 'Swimlane' },
//      { name: 'Dany', gender: 'Male', company: 'KFC', ompany: 'fc' },
//      { name: 'Molly', gender: 'Female', company: 'Burger King', ompany: 'Swimlane' },
//    ];
//    columns = [
//      { prop: 'Date' },
//      { name: 'Created By' },
//      { name: 'Update Disposition' },
//      { name: 'Update'}

//    ];  [columns]="columns" 

    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder, private proSrvc:ProtrackService)
    {

    }
    ngOnInit(): void {
       this.createForm();
       this.showHistory();
       this.getcomments();
    console.log(this.taskInfo,'tf');

    }

    showView(view: string) {
        this.view = view;
      }
    createForm()
    {
        this.ViewTaskForm = this.formBuilder.group({

        })
    }

    showHistory(){
        this.proSrvc.getHistoryComment().subscribe(res =>{

this.HistoryComm = res;
console.log(this.HistoryComm,'Hiscomm');

        })
    }

    getcomments(){
        this.proSrvc.getCommentS().subscribe(res =>{

this.comments = res;
console.log(this.comments,'getcomments');

        })
    }

    postcomments(){
        if (this.newComment.comment.trim() !== '') {
        this.proSrvc.PostCommentS(this.newComment).subscribe(res =>{
console.log(this.comments,'postcomments');
this.getcomments();
this.newComment.comment = "";

        })
    }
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

    






   
  





}