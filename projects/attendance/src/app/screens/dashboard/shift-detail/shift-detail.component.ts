import { Component, Input, OnInit } from '@angular/core';
import { Shift } from 'models';

@Component({
  selector: 'app-shift-detail',
  templateUrl: './shift-detail.component.html',
  styleUrls: ['./shift-detail.component.scss']
})
export class ShiftDetailComponent implements OnInit {

  @Input()
  selectedShift: Shift;

  constructor() { }

  ngOnInit(): void {
  }

}
