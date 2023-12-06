import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { CommonUtility, ExcelExportService, LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-orverdue-summery',
  templateUrl: './orverdue-summery.component.html',
  styleUrls: ['./orverdue-summery.component.scss']
})
export class OrverdueSummeryComponent implements OnInit {

  newData = {}
  columnMetaInfo: any[] = [];
  getRowClass: any;
  academicYearData: any[] = [];
  overDueReport: any
  loading: boolean;
  search: any;
  total: number;
  departmentOptions: any[] = [];
  outputArray: any;
  allDepts: any;
  queryData: string;
  summary: any[] = [];
  allTiles: any[] = [];
  paramData: any;
  indexValue: number

  original_object: any;
  element_wise_objects: any



  colors: any[] = ["#1E55D3", "#BA7337", "#250852", "#1E5502", "#BA7337", "#510852", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
    "#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
  ];

  overDueForm = new FormGroup({
    department: new FormControl(null, [Validators.required]),

  });

  constructor(private activedRoute: ActivatedRoute,
    private api: ProgressPathService,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getQueryData()
    this.getDepartments();
    this.getAllDepartments()
  }

  getAllDepartments() {
    this.api.getAllDepts().subscribe((res: any) => {
      this.departmentOptions = res
    })
  }


  private getQueryData() {
    this.activedRoute.queryParams.subscribe((params: any) => {
      this.paramData = params.department
      this.overDueForm.patchValue({
        department: params.department
      });
      const reqBody = params.department
      this.api.statisticdata(reqBody).subscribe((result: any) => {
        this.allTiles = result
        console.log(this.allTiles)
        const resultArray = Object.entries(this.allTiles);
        console.log(resultArray[0]);



        Object.keys(this.allTiles).forEach((key: any) => {
          Object.keys(this.allTiles[key]).forEach((element: any) => {
            if (this.newData.hasOwnProperty(element)) {
              this.newData[element] = this.newData[element] + this.allTiles[key][element]
            } else {
              this.newData[element] = this.allTiles[key][element]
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
  objectKeys(data: any) {
    return Object.keys(data)
  }

  getDepartments() {
    this.api.getAllDepts().subscribe((res: any) => {
      this.allDepts = res
    })
  }

  viewSummaryReport() {
    
    this.api.statisticdata(this.overDueForm.value.department).subscribe((res: any) => {
      this.allTiles = res
      this.newData = {};
      Object.keys(this.allTiles).forEach((key: any) => {
        Object.keys(this.allTiles[key]).forEach((element: any) => {
          if (this.newData.hasOwnProperty(element)) {
            this.newData[element] = this.newData[element] + this.allTiles[key][element]
          } else {
            this.newData[element] = this.allTiles[key][element]
          }
        })
      })
      // this.objectKeys(this.newData).forEach(head => {
      //   let color = Math.floor(0x1000000 * Math.random()).toString(16);
      //   this.colors.push('#' + ('000000' + color).slice(-6));
      // });
    });

  }


  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  download() {
    const data = CommonUtility.exportExcelDataGenerator(this.overDueReport, this.columnMetaInfo);
    this.exportService.exportAsExcelFile(data, "Overdue Summary");
  }

  tileReplaceString(tile) {
    return tile && tile.replace('more then', '>').replace('more than', '>');
  }

  sendTile(data: any, i: number) {
    if (i == 0) {
      this.indexValue = 1
    }
    else if (i == 1) {
      this.indexValue = 3
    }
    else if (i == 2) {
      this.indexValue = 5
    }
    else if (i == 3) {
      this.indexValue = 7
    }
    this.api.postOverDue(this.paramData, this.indexValue,).subscribe((res: any) => {
      this.overDueReport = res
    })
  }
}
