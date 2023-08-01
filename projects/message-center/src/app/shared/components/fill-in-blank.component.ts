import { Component, EventEmitter, OnInit, Input, Output } from '@angular/core';

@Component({
  selector: 'fill-in-blank',
  template: `
  <ng-container *ngFor="let text of texts; let i = index">
    {{text}}<input style="border: none; border-bottom: 1px solid;" *ngIf="i!==texts.length-1" maxlength="30" type="text" [(ngModel)]="value[i]" (ngModelChange)="onValueChange(text,i)">
  </ng-container>
  `
})
export class FillInBlankComponent implements OnInit {

  @Input() textline: string;

  @Input() fields: string[];

  @Output() valueChanged = new EventEmitter();
  
  outputLine: string = '';

  texts: string[];

  value: string[] = [];

  constructor() {}

  ngOnInit() {

    let regex = null;
    if (this.fields && this.fields.length > 0) {
      regex = new RegExp(this.fields.join("|"), 'gi');
    }
    this.texts = this.textline.split(regex);
  }

  onValueChange(text,index) { // Updated According to requirement
    this.valueChanged.emit({ index: index, value: this.value[index] });
  }
}