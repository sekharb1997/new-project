import { Component, OnInit } from '@angular/core';
import { UserAuthService, AppService } from 'projects/common/src/public-api';
import { Apps } from 'models';
import { DashboardService } from '../../core/service/dashboard.service';
import { NgxSpinnerService } from 'ngx-spinner';
import * as moment from 'moment';
import { Router } from '@angular/router';

@Component({
    templateUrl: './apps.component.html',
    styleUrls: ['./apps.component.scss']
})
export class AppsComponent implements OnInit {

    constructor() { }

    ngOnInit() {}
}

