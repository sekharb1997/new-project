import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { JLane, JIssue } from '../../shared/card-model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { ProgressPathService } from '../../core/service/progress-path.service';

@Component({
  selector: '[proboardlist]',
  templateUrl: './pro-list.component.html',
  styleUrls: ['./pro-list.component.scss'],
  encapsulation: ViewEncapsulation.None

})
export class ProListComponent implements OnInit {

  @Input() lane: any;

  constructor(private progressService: ProgressPathService) {}

  ngOnInit() {}

  drop(event: any,status:string, statusId) {
    console.log(" drop "+JSON.stringify(statusId));
    let isMovingInsideTheSameList = event.previousContainer === event.container;
    if (isMovingInsideTheSameList) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      task['statusId'] = statusId;
      this.progressService.updateTask(task).subscribe((res) => {

      });
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }
}
