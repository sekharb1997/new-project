import { Component, OnInit } from '@angular/core';
import { Task } from '../../shared/card-model';
import { ProtrackService } from '../../core/service/protrack.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
@Component({
  selector: 'app-card-view',
  templateUrl: './card-view.component.html',
  styleUrls: ['./card-view.component.scss']
})
export class CardViewComponent implements OnInit {
  // data : []
  lanes: Task[];

  data:any[];
  columnData: { [key: string]: Task[] } = {
    "Finished": [
      // ... tasks in Finished column ...
    ],
    "New": [
      // ... tasks in New column ...
    ],
  }

  constructor(private proserv:ProtrackService) { }

  ngOnInit(): void {
    this.showCards();
this.lanes = this.data;
// console.log(this.lanes,'ddddd')
  }
  

  showCards(){
    this.proserv.getUsersData().subscribe((res)=>{
      this.data = res;
      this.lanes = this.data
      console.log(this.data,this.lanes, 'check data')
      console.log(this.lanes, 'check lanes');

      this.data = Object.keys(res).map(key => {
        return {
            status: key,
            value: res[key]
        }
    })
    console.log('data '+JSON.stringify(this.data));
    })}

    
  drop(event: CdkDragDrop<any[]>, targetColumn: string): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Handle moving between columns
    }
  }
    
}
