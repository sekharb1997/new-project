import { Component, OnInit } from '@angular/core';
import { FormGroup,FormControl,Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProgressPathService } from '../../../core/service/progress-path.service';

@Component({
  selector: 'app-orverdue-summery',
  templateUrl: './orverdue-summery.component.html',
  styleUrls: ['./orverdue-summery.component.scss']
})
export class OrverdueSummeryComponent implements OnInit {
  
   newData={}
  columnMetaInfo: any[]=[];
  getRowClass:any;
  academicYearData:any[]=[];
  loading:boolean;
  search:any;
  total:number;
  departmentOptions: any[] = [];
  outputArray:any;
  allDepts:any;
  queryData:string;
  summary:any[]=[];
  allTiles: any[]=[];

  indexValue:number

  original_object:any;
  element_wise_objects:any

  sprintForm = new FormGroup({
    department: new FormControl(null, [Validators.required]),

  });

  colors: any[] = []



  constructor(private activedRoute: ActivatedRoute,
              private api: ProgressPathService
    ) { }

  ngOnInit(): void {
    this.getQueryData()
    this.getDepartments();
  }
  private getQueryData(){
    this.activedRoute.queryParams.subscribe((params:any)=>{
      this.sprintForm.patchValue({
        department: params.department
      });
      const reqBody= params.department
     this.api.statisticdata(reqBody).subscribe((result:any)=>{
         this.allTiles=result
             Object.keys(this.allTiles).forEach((key:any)=>{
              Object.keys(this.allTiles[key]).forEach((element:any)=>{
                console.log(element,this.allTiles[key][element])
                if(this.newData.hasOwnProperty(element)){
                   this.newData[element]=this.newData[element]+this.allTiles[key][element]
                }else{
                  this.newData[element]=this.allTiles[key][element]
                }
              })
             })
             this.objectKeys(this.newData).forEach(head => {
              let color = Math.floor(0x1000000 * Math.random()).toString(16);
              this.colors.push('#' + ('000000' + color).slice(-6));
            });
     })
    
    })
  }
   objectKeys(data:any){
       return Object.keys(data)
   }

   getDepartments(){
     this.api.getAllDepts().subscribe((res:any)=>{
         this.allDepts=res
     })
   }

  viewSummaryReport(){

  }
  feeHeadChange(){

  }

  setColumnConfig(data:any){

  }
  download(){

  }
  sendTile(data:any,i: number){
    if(i==0){
     this.indexValue=1
    }
    else if(i==1){
        this.indexValue=3
    }
    else if(i==2){
      this.indexValue=5
    }
    else if(i==3){
     this.indexValue=7
    }
    console.log(this.indexValue)
    this.api.getOverDue(this.indexValue).subscribe((res:any)=>{
    })
  }
}
