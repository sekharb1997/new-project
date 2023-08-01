import { Component, OnInit } from '@angular/core';
import { NotificationType } from 'models';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { DatepickerDateCustomClasses } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, ExcelExportService, MessageService } from 'projects/common/src/lib';
import { NotificationService } from '../../core/service/notification.service';
import { RoleService } from "projects/common/src/public-api";

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss']
})
export class NotificationComponent implements OnInit {

  notificationReports: any[] = [];
  notificationType: NotificationType = NotificationType.SMS;
  NotificationTypeEnum = NotificationType;
  fromDate: string;
  toDate: string;
  bsConfig = {
    ...DefaultDateOption,
  };
  duration: any;
  dateCustomClasses: DatepickerDateCustomClasses[];
  showNotificationStatus = true;
  constructor(
    private notificationService: NotificationService,
    private activedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private exportService: ExcelExportService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    const today = new Date();    
    this.dateCustomClasses = [
      { date: today, classes: ['bg-light'] }
    ];
    this.getQueryData();
  }

  private getNotificationReport() {
    console.log("--- getNotificationReport ");
    this.spinner.show();
    const fromDate = moment(this.duration[0]).format('YYYY-MM-DD');
    const toDate = moment(this.duration[1]).format('YYYY-MM-DD');
    var type = "SMS";
    if(this.notificationType ==  this.NotificationTypeEnum.SMS)
    {
      type = "SMS";
    }
    else if(this.notificationType ==  this.NotificationTypeEnum.EMAIL)
    {
      type = "EMAIL";
    } 
    else if(this.notificationType ==  this.NotificationTypeEnum.PUSH_MOBILE)
    {
      type = "PUSH_MOBILE";
    }
    this.notificationService.getNotificationReport(type, fromDate, toDate).subscribe((reports: any[]) => {
      if (reports?.length > 0) {
        this.notificationReports = reports;
        for (const notification of this.notificationReports) {
          if (notification.failed > 0) {
            notification.status = 'FAILED'
          } else if (notification.sent > 0) {
            notification.status = 'SENT'
          } else if (notification.delivered > 0) {
            notification.status = 'DELIVERED'
          }
        }
      } else {
        this.notificationReports = [];
      }
        this.spinner.hide();
    },
        error => {
            this.notificationReports = [];
            this.spinner.hide();
        });
      }

      private getNotificationsByMessageRef(messageRefId: string, status: string, index: number, size: number) {
        this.spinner.show();
        this.notificationService.getNotificationsByMessageRef(messageRefId, status, size).subscribe((reports: any) => {
          if (reports && reports.content && reports.content.length > 0) {
            this.notificationReports[index].content = reports.content;
          } else {
            this.notificationReports[index].content = [];
          }
            this.spinner.hide();
        },
            error => {
              this.notificationReports[index].content = [];
                this.spinner.hide();
            });
          }

      private getNotificationsByNotificationCategory(notification: any, index: number) 
      {
        var type = "SMS";
        if(this.notificationType ==  this.NotificationTypeEnum.SMS)
        {
          type = "SMS";
        }
        else if(this.notificationType ==  this.NotificationTypeEnum.EMAIL)
        {
          type = "EMAIL";
        } 
        else if(this.notificationType ==  this.NotificationTypeEnum.PUSH_MOBILE)
        {
          type = "PUSH_MOBILE";
        }
        const params =
        { 
          fromDate : moment(this.duration[0]).format('YYYY-MM-DD'),
          toDate : moment(this.duration[1]).format('YYYY-MM-DD'),
          sentTs : notification?.date,
          notificationCategory : notification?.category,
          recipientType : notification?.recipientType,
          notificationType : type
        }
        this.notificationService.getNotificationsByNotificationCategory(params).subscribe((reports: any) => {
          if (reports && reports.content && reports.content.length > 0) {
            this.notificationReports[index].content = reports.content;
          } else {
            this.notificationReports[index].content = [];
          }
            this.spinner.hide();
        },
            error => {
              this.notificationReports[index].content = [];
                this.spinner.hide();
            });        
      }      

      accordianOpened(event, notification, index) {
        if (event) {
          const count = this.getStatusCount(notification);
          if (count > 0) {
            if(this.notificationType == "Email" || this.notificationType == "Mobile App Notification")
            {
              this.getNotificationsByNotificationCategory(notification, index);
            }
            else
            {
              this.getNotificationsByMessageRef(notification?.messageReferenceId, notification?.status, index, count); 
            }
          } else {
            this.notificationReports[index].content = [];
          }
        } else {
          this.notificationReports[index].content = [];
        }
      }

      radioClicked(event, index, status) {
        const notification = JSON.parse(JSON.stringify(this.notificationReports[index]));
        notification.status = status;
        const count = this.getStatusCount(notification);
        if (count > 0) {
          this.getNotificationsByMessageRef(notification?.messageReferenceId, status, index, count)
          this.notificationReports[index].status = status;
        }
        event.stopPropagation();
      }

      private getStatusCount(notification): number {
        let count = 0;
          switch(notification.status) {
            case 'SENT': {
              if (notification.sent > 0) {
                count = notification.sent;
              }
              break;
            }
            case 'DELIVERED': {
              if (notification.delivered > 0) {
                count = notification.delivered;
              }
              break;
            }
            case 'FAILED': {
              if (notification.failed > 0) {
                count = notification.failed;
              }
              break;
            }
          }
          return count;
      }

      search() {
        console.log("----  inside search "+JSON.stringify(this.notificationType));
        if (this.duration && this.duration.length === 2 && this.notificationType) {
          this.getNotificationReport();
          if(this.notificationType == "SMS")
          {
            this.showNotificationStatus = true;
          }
          else{
            this.showNotificationStatus = false;
          }
        }
      }

      download() {
        if (this.notificationReports && this.notificationReports.length > 0) {
          const data: any[] = this.notificationReports.map((x, index) => {
            const temp = {
              "S.No": index + 1,
              "Message Reference ID": x.messageReferenceId,
              "Category": x.category,
              "Date": x.date,
              "sent": x.sent?x.sent:0,              
            };
            if(this.notificationType == this.NotificationTypeEnum.SMS)
            {
              temp['delivered'] = x.delivered?x.delivered:0;
              temp['failed'] = x.failed?x.failed:0;
            }
            return temp;
          });
          this.exportService.exportAsExcelFile(data, "Notification Report");
        }
    }

    private getQueryData() {
      this.activedRoute.queryParams.subscribe(result => {
          this.setData(result);
      });
  }

  private setData(params) {
    console.log(params);
    const paramStartDate = params.dateRange ? new Date(params.dateRange[0]) : null;
    const paramEndDate = params.dateRange ? new Date(params.dateRange[1]) : null;
    
    this.duration = paramStartDate && paramEndDate ? [paramStartDate, paramEndDate] : null;
     console.log('duration '+this.duration);       
    this.notificationType = params.notificationType;
    this.search();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  } 
}
