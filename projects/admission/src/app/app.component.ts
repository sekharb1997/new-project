import { Component, OnInit } from '@angular/core';
import { AppService, RoleService, UserAuthService } from 'projects/common/src/public-api';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  constructor(
    private authService: UserAuthService,
    private appService: AppService,
    private roleService: RoleService) {
  }

  ngOnInit() {
    // this.getToken();    
    this.getSecurityGroups();
    this.getColumnConfig();
  }

  private async getToken() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
      await this.authService.saveToken(token);
    } 
    const employeName = urlParams.get('employeeName');
		if (employeName) {
			this.authService.saveEmployeeName(employeName)
		}
    const schoolName = urlParams.get('schoolName');
		if (schoolName) {
			this.authService.saveSchoolName(schoolName)
		}
  }

  private getColumnConfig() {
    this.appService.datatableSetup('ADMISSIONS');
  }

  private getSecurityGroups() {
    this.roleService.getSecurityGroups('Admissions');
  }
}
