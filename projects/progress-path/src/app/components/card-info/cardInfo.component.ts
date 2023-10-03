import { Component, OnInit, Input } from '@angular/core';
import { JIssue } from '../../shared/card-model';
import { ProtrackService } from '../../core/service/protrack.service';
import { Images } from '../../core/constant';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ViewTaskInfoComponent } from '../view-task-info/view-task-info.component';
import { regExpEscape } from '@ng-bootstrap/ng-bootstrap/util/util';

@Component({
  selector: 'cardInfo',
  templateUrl: './cardInfo.component.html',
  styleUrls: ['./cardInfo.component.scss']
})
export class cardInfoComponent implements OnInit {
  @Input() issue: any;
  data : [];
  AddTaskModal: BsModalRef;
  colors = ["#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
        "#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
    ];

  constructor(private proserv:ProtrackService,
    private modalService: BsModalService) { }

  ngOnInit(): void {
    this.showCards();
  }

  showCards(){
    const employeeId = sessionStorage.getItem("employeeId");
    this.proserv.getUsersData(employeeId).subscribe((res)=>{
     this.data = res;
  //  console.log(this.data, 'check data')
      })
  const empid = this.issue.assignedEmpId;
  const employeeImages: any[] = JSON.parse(sessionStorage.getItem('employeeImages'));
  if(employeeImages) {
    const filter = employeeImages.filter(image => image['name'].startsWith(empid));
    // console.log('filtered list ' + JSON.stringify(filter))
    if (filter && filter.length > 0) {
      this.issue['imageUrl'] = filter[0].url;
    }
    else {
      this.issue['imageUrl'] = Images.user;
    }
    let color = Math.floor(0x900000 * Math.random()).toString(16);
    this.issue['color'] = '#' + ('000000' + color).slice(-6);
    const date = new Date();
    const dueDate = new Date(this.issue.dueDate);
    console.log("date "+date);
    console.log("dueDate "+dueDate);

    if(date.getDate() > dueDate.getDate())
    {
      this.issue['showOverDueFlag'] = true;
    }
    else{
      this.issue['showOverDueFlag'] = false;
    }

    if(dueDate.getDate() == date.getDate())
    {
      this.issue['showDueTodayFlag'] = true;
    }
    else
    {
      this.issue['showDueTodayFlag'] = false;
    }
    
   }
  }

  openCardInfo(issue)
  {
    const initialState = {taskInfo : issue};

    let statusList = JSON.parse(window.sessionStorage.getItem("Department Status"));
    console.log(" statusList "+JSON.stringify(statusList))
    statusList.forEach( status => {
      if(issue.statusId ==status.statusId)
      {
        issue["taskStatus"] = status.statusCd;
      }
    })
    console.log(issue);
    this.AddTaskModal = this.modalService.show(ViewTaskInfoComponent, {initialState, class:"modal-xl",backdrop:'static', });
    this.AddTaskModal.content.onClose.subscribe((result) => {
      console.log('result '+result)
      this.issue = result;
    })

  }

}
