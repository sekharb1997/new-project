import { Component, OnInit } from '@angular/core';
import { JLane, MOCK_LANES } from "../shared/card-model";
import { ProtrackService } from '../core/service/protrack.service';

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



  


  constructor(private proserv:ProtrackService) { }

  ngOnInit() {
    //this.lanes = ["ABC","DEF"];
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
    console.log(" inisid e task")
    this.proserv.getUsersData().subscribe((res)=>{
      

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
  }
  

}
