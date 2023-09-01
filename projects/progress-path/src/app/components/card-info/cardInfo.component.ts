import { Component, OnInit, Input } from '@angular/core';
import { JIssue } from '../../shared/card-model';
import { ProtrackService } from '../../core/service/protrack.service';
import { Images } from '../../core/constant';

@Component({
  selector: 'cardInfo',
  templateUrl: './cardInfo.component.html',
  styleUrls: ['./cardInfo.component.scss']
})
export class cardInfoComponent implements OnInit {
  @Input() issue: any;
  data : []

  constructor(private proserv:ProtrackService) { }

  ngOnInit(): void {
    this.showCards();
  }

  showCards(){
    const employeeId = sessionStorage.getItem("employeeId");
    this.proserv.getUsersData(employeeId).subscribe((res)=>{
     this.data = res;
   console.log(this.data, 'check data')
      })
  const empid = this.issue.assignedEmpId;
  const employeeImages: any[] = JSON.parse(sessionStorage.getItem('employeeImages'));
  if(employeeImages) {
    const filter = employeeImages.filter(image => image['name'].startsWith(empid));
    console.log('filtered list ' + JSON.stringify(filter))
    if (filter && filter.length > 0) {
      this.issue['imageUrl'] = filter[0].url;
    }
    else {
      this.issue['imageUrl'] = Images.user;
    }
  }
  }

}
