import { EventEmitter, Injectable } from "@angular/core";
import { Exam, MessageAttendance, MessageEmployee, Shift, Template } from 'models';
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable, Subject } from 'rxjs';
import { APIConstant } from "../constant";
import { environment } from "../../../environments/environment";

@Injectable({
    providedIn: "root",
})
export class MessageService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.message + "/");
    }
    creditMessages: EventEmitter<any> = new EventEmitter();
    // creditMessages$: Observable<any>;
    // private creditSubject = new Subject<any>();
    // creditMessages(data) {
    //     this.creditSubject.next(data);
    // }

    getTemplateDataById(tempalateId: any): Observable<any> {
        const apiPath = environment.apiPath;
        return this.baseService.get<any>(`${apiPath}/message-center/notifications/templates/dltTempalteId?dltTempalteId=${tempalateId}`);
    }

    getShiftsVersion2(profileType: string, classroomIdList?: number[]): Observable<Shift[]> {
        let params = CommonUtility.convertObjectToParams({ profileType });
        return this.baseService.post<Shift[]>(`${APIConstant.shiftsV2}?${params}`, classroomIdList);
    }

    sendAttendanceNotification(notificationBody): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.attendanceNotifications}`, notificationBody);
    }

    getEmployeeAbsentReport(reportBody): Observable<MessageAttendance[]> {
        return this.baseService.put<MessageAttendance[]>(`${APIConstant.employeeAbsentReport}`, reportBody);
    }

    getStudentAbsentReport(reportBody): Observable<MessageAttendance[]> {
        return this.baseService.put<MessageAttendance[]>(`${APIConstant.studentAbsentReport}`, reportBody);
    }

    getStudentLateEntryReport(reportBody): Observable<MessageAttendance[]> {
        return this.baseService.put<MessageAttendance[]>(`${APIConstant.studentLateEntryReport}`, reportBody);
    }

    getEmployeeLateEntryReport(reportBody): Observable<MessageAttendance[]> {
        return this.baseService.put<MessageAttendance[]>(`${APIConstant.employeeLateEntryReport}`, reportBody);
    }

    sendGeneralNotification(notificationBody): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.generalNotifications}`, notificationBody);
    }

    sendGeneralEnquiryNotification(notificationBody): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.generalNotificationForEnquiries}`, notificationBody);
    }

    sendFollowUpEnquiryNotification(notificationBody): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.followUpEnquiries}`, notificationBody);
    }

    getEmployeeDepartments(): Observable<string[]> {
        return this.baseService.get<string[]>(`${APIConstant.employeeDepartments}`);
    }

    getEmployeesByDepts(departments: string[]): Observable<MessageEmployee[]> {
        return this.baseService.post<MessageEmployee[]>(`${APIConstant.employeesByDept}`, departments);
    }

    getStudentReport(requestBody: any, boardingType: string[], search: any): Observable<any[]> {
        search.includeContactDetails = true;
        let params = CommonUtility.convertObjectToParams(search);
        if (boardingType && boardingType.length > 0) {
            for (const bt of boardingType) {
                params.append('boardingType', bt)
            }
        }
        return this.baseService.post<any[]>(`${APIConstant.studentReport}?${params}`, requestBody);
    }

    getDueReport(body: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.dueReport}`, body);
    }

    getYearWiseDueReport(body: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.yearWiseDueReport}`, body);
    }

    getStudentsMobile(classroomId: number): Observable<any[]> {
        let params = CommonUtility.convertObjectToParams({ classroomId });
        return this.baseService.get<any[]>(`${APIConstant.mobileStudents}?${params}`);
    }

    getAllTemplates(data: {}): Observable<Template[]> {
        let params = CommonUtility.convertObjectToParams(data);
        return this.baseService.get<Template[]>(`${APIConstant.template}?${params}`);
    }

    getCategories(): Observable<any[]> {
        return this.baseService.get<any[]>(`${APIConstant.categories}`);
    }

    getTemplates(templateType): Observable<Template[]> {
        return this.baseService.get<Template[]>(`${APIConstant.template}?notificationType=${templateType}`);
    }

    updateTemplate(template: Template): Observable<Template> {
        return this.baseService.put<Template>(`${APIConstant.template}`, template);
    }

    addTemplate(template: Template): Observable<Template> {
        return this.baseService.post<Template>(`${APIConstant.template}`, template);
    }

    deleteTemplate(templateId: any): Observable<any> {
        return this.baseService.delete(`${APIConstant.template}?templateId=${templateId}`);
    }

    getSMSCredits(): Observable<any> {
        let params = CommonUtility.convertObjectToParams({ notificationType: 'SMS' });
        return this.baseService.get<any>(`${APIConstant.credits}?${params}`);
    }

    getTemplateVariable(category: string): Observable<string[]> {
        let params = CommonUtility.convertObjectToParams({ category });
        return this.baseService.get<string[]>(`${APIConstant.templateVariable}?${params}`);
    }

    getDefaultTemplates(type: string, category: string): Observable<Template[]> {
        let params = CommonUtility.convertObjectToParams({ type, category });
        return this.baseService.get<Template[]>(`${APIConstant.templateDefault}?${params}`);
    }

    getFeeHead(academicYear: any, data: any): Observable<any> {
        //let params = CommonUtility.convertObjectToParams({ academicYear });
        return this.baseService.post<any>(`${APIConstant.feeHeads}`, data);
    }

    getDepartments(): Observable<string[]> {
        return this.baseService.get<string[]>(`${APIConstant.departments}`);
    }

    getEmployeesByDepartmetns(departments: string[]): Observable<MessageEmployee[]> {
        return this.baseService.post<MessageEmployee[]>(`${APIConstant.employeesByDepartments}`, departments);
    }

    getExamByClassroomAcademicYear(params): Observable<Exam[]> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.exams}?${query}`);
      }
}
