import { Component, OnInit } from '@angular/core';
import { JLane, MOCK_LANES } from "../shared/card-model";

@Component({
  selector: 'proboard',
  templateUrl: './pro-board.component.html',
  styleUrls: ['./pro-board.component.scss']
})
export class ProBoardComponent implements OnInit {
  showAllUsers: boolean = false;
  searchText='';
  
  lanes: JLane[];


  constructor() { }

  ngOnInit() {
    this.lanes = MOCK_LANES;

  }

  toggleUsers() {
    this.showAllUsers = !this.showAllUsers;
  }
  

}
