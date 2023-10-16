import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-admission-fee',
  templateUrl: './admission-fee.component.html',
  styleUrls: ['./admission-fee.component.scss']
})
export class AdmissionFeeComponent implements OnInit {

  isEditMode: boolean;

  constructor() { }

  ngOnInit(): void {
  }
  onValueChange(rowIndex) {

  }

  edit(){

  }
  cancel(){
    
  }

}
