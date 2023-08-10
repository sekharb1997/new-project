import { Component, OnInit, Input } from '@angular/core';
import { JIssue } from '../../shared/card-model';
import { ProtrackService } from '../../core/service/protrack.service';

@Component({
  selector: 'cardInfo',
  templateUrl: './cardInfo.component.html',
  styleUrls: ['./cardInfo.component.scss']
})
export class cardInfoComponent implements OnInit {
  @Input() issue: JIssue;
  data : []

  constructor(private proserv:ProtrackService) { }

  ngOnInit(): void {
    this.showCards();
  }

  showCards(){
this.proserv.getUsersData().subscribe((res)=>{
  this.data = res;
  console.log(this.data, 'check data')
})
  }

}
