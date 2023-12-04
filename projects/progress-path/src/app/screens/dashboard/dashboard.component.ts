import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ProgressPathService } from '../../core/service/progress-path.service';
import { CommonConstant } from '../../core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  allDepartments: any =[];

  constructor(private progressPathService: ProgressPathService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService) { }

  myTaskStatusList: any[];
  teamTaskStatusList: any[];
  allTaskReport: any[];
  agingReport: any[];
  colorScheme1 = {
    domain: ['#9D96FF']
  };
  colorScheme2 = {
    domain: ['#e46e6a']
  };
  colorSchemes = {
    domain: ['#ff7f56', '#94abff', '#ffbf44', '#65e35a']
  }
  randomColourScheme = { domain: [] };
  randomColourSchemeForAll = { domain: [] };
  colour: any;

  view: any[] = [500, 400];
  view1: any[] = [250, 200];

  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = true;
  showLegend: boolean = true;
  showXAxisLabel: boolean = false;
  showYAxisLabel: boolean = false;
  showLabels: boolean = true;
  isDoughnut: boolean = true;
  legendPosition: string = 'below';
  department:string ;

  ngOnInit(): void {
    this.getDepartments();
    this.getMyTaskStatus();
    if(this.securityRights('DASHBOARD_VIEW')){
       this.getSuperUserTeamTaskStatus();
    }
    else
    {
    this.getTeamTaskStatus();
    }
    this.getAllTasks();
    this.getAgingReport();
    
  }

  getMyTaskStatus() {
    this.spinner.show();
    this.myTaskStatusList = [];
    this.progressPathService.getMyTaskStatus(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(
      (result: any) => {
        if (result) {
          for (const [key, value] of Object.entries(result)) {
            let obj = {
              name: key,
              value: value
            }

            this.myTaskStatusList.push(obj);
          }
        }
        this.spinner.hide();
      },
      (error) => {
        this.myTaskStatusList = [];
        this.spinner.hide();
      }
    );
  }
getSuperUserTeamTaskStatus()
{
  this.spinner.show();
    this.teamTaskStatusList = [];
    console.log(' getSuperUserTeamTaskStatus '+this.department)
        this.progressPathService.getTeamTaskStatus(this.department).subscribe(
          (result: any) => {
            if (result) {
              for (const [key, value] of Object.entries(result)) {
                let obj = {
                  name: key,
                  value: value
                }

                this.teamTaskStatusList.push(obj);
              }
            }
            this.spinner.hide();
          },
          (error) => {
            this.teamTaskStatusList = [];
            this.spinner.hide();
          }
        );
      }


  getTeamTaskStatus() {
    this.spinner.show();
    this.teamTaskStatusList = [];
    this.progressPathService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
      if (res) {
        this.progressPathService.getTeamTaskStatus(res['department']).subscribe(
          (result: any) => {
            if (result) {
              for (const [key, value] of Object.entries(result)) {
                let obj = {
                  name: key,
                  value: value
                }

                this.teamTaskStatusList.push(obj);
              }
            }
            this.spinner.hide();
          },
          (error) => {
            this.teamTaskStatusList = [];
            this.spinner.hide();
          }
        );
      }
    });
    
  }

  getDepartments()
  {
      this.progressPathService.getDepartments().subscribe((response) => {
          this.allDepartments = response;
          this.department = this.allDepartments[0];
          console.log("department "+this.department)
          if(this.securityRights("DASHBOARD_VIEW"))
    {
      this.getSuperUserTeamTaskStatus();
      //this.getTeamTaskStatus();
      this.getAllTasks();
      this.getAgingReport();
    }
      });
  }


  getAllTasks() {
    this.spinner.show();
    this.allTaskReport = [];
    if(!this.securityRights('DASHBOARD_VIEW'))
    {
    this.progressPathService.getAllTasksByEmployeeProfileIdForDashboard(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(
      (result: any) => {
        if (result && result.length > 0) {
          this.allTaskReport = result;
        }
      },
      (error) => {
        this.allTaskReport = [];
        this.spinner.hide();
      }
    );
  }
  else{
    this.progressPathService.getAllTasksByDepartmentName(this.department).subscribe(
      (result: any) => {
        if (result && result.length > 0) {
          this.allTaskReport = result;
        }
      },
      (error) => {
        this.allTaskReport = [];
        this.spinner.hide();
      }
    );
  }
  }

  changeDepartment()
  {
    console.log("  deprtment "+this.department);
    this.getAgingReport();
    this.getSuperUserTeamTaskStatus();
    this.getAllTasks();

  }

  getAgingReport() {
    this.spinner.show();
    this.agingReport = [];
    if(!this.securityRights("DASHBOARD_VIEW"))
    {
      this.agingReport =[];
    this.progressPathService.getAgingReport(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(
      (result: any) => {
        this.colour = [];
        for (const [key, value] of Object.entries(result)) {
          let obj = {
            value: parseFloat(value.toString()),
            name: key,
            legend: key
          }
          this.agingReport.push(obj);
          let color = Math.floor(0x1000000 * Math.random()).toString(16);
          this.randomColourScheme.domain.push('#' + ('000000' + color).slice(-6));
          this.colour.push({
            colour: '#' + ('000000' + color).slice(-6),
            name: key
          });
        }
        console.log(this.agingReport);
        this.spinner.hide();
      },
      (error) => {
        this.agingReport = [];
        this.spinner.hide();
      }
    );
    }
    else{
      this.agingReport =[];
      this.progressPathService.getAgingReportByDepartment(this.department).subscribe(
        (result: any) => {
          this.colour = [];
          for (const [key, value] of Object.entries(result)) {
            let obj = {
              value: parseFloat(value.toString()),
              name: key,
              legend: key
            }
            this.agingReport.push(obj);
            let color = Math.floor(0x1000000 * Math.random()).toString(16);
            this.randomColourScheme.domain.push('#' + ('000000' + color).slice(-6));
            this.colour.push({
              colour: '#' + ('000000' + color).slice(-6),
              name: key
            });
          }
          this.spinner.hide();
        },
        (error) => {
          this.agingReport = [];
          this.spinner.hide();
        }
      );
      
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
