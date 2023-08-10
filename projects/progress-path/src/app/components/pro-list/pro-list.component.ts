import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { JLane, JIssue } from '../../shared/card-model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';

@Component({
  selector: '[proboardlist]',
  templateUrl: './pro-list.component.html',
  styleUrls: ['./pro-list.component.scss'],
  encapsulation: ViewEncapsulation.None

})
export class ProListComponent implements OnInit {

  @Input() lane: JLane;

  constructor() {}

  ngOnInit() {}

  drop(event: CdkDragDrop<JIssue[]>) {
    let isMovingInsideTheSameList = event.previousContainer === event.container;
    if (isMovingInsideTheSameList) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }
}
