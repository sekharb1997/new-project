import { APIConstant } from '@admission-core';
import { Injectable } from '@angular/core';
import { BaseService, CommonUtility } from 'projects/common/src/lib';
import { Stats } from 'projects/model/enquiry';
import { Notes } from 'projects/model/notes';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EnquiryService {

  constructor(
    protected baseService: BaseService
  ) { }

  getEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.enquiriesByAssignee}?${params}`);
  }

  getEnquiriesByDateRange(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.enquiryReport}?${params}`);
  }

  assignEnquiries(employeeProfileId: number, employeeIds: number[]): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams({ employeeProfileId });
    return this.baseService.put<any[]>(`${APIConstant.enquiriesAssign}?${params}`, employeeIds);
  }

  getUnAssignedEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.unassigned}?${params}`);
  }

  getEnquiryById(enquiryId: number): Observable<any> {
    const params = CommonUtility.convertObjectToParams({ enquiryId });
    return this.baseService.get<any>(`${APIConstant.enquiries}?${params}`);
  }

  getEnquiryStats(query: any): Observable<any> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any>(`${APIConstant.enquiryStats}?${params}`);
  }

  getGradeEnquiry(data:any){
      return this.baseService.get<any>(`${APIConstant.gradeEnquiry}?academicYear=${data}`)
  }

  updateEnquiryStatus(data: { enquiryId: number, enquiryStatus: string, classroomId?: number }): Observable<void> {
    const params = CommonUtility.convertObjectToParams({ ...data });
    return this.baseService.put<void>(`${APIConstant.enquiryStatus}?${params}`, {});
  }

  updateEnquiryFollowupDate(enquiryId: number, date: string): Observable<void> {
    const params = CommonUtility.convertObjectToParams({ enquiryId, date });
    return this.baseService.put<void>(`${APIConstant.enquiryDate}?${params}`, {});
  }

  addEnquriesNotes(note: Notes): Observable<Notes> {
    return this.baseService.post<Notes>(`${APIConstant.enquiryNotes}`, note);
  }

  getNotes(enquiryId: number): Observable<Notes[]> {
    const params = CommonUtility.convertObjectToParams({ enquiryId });
    return this.baseService.get<Notes[]>(`${APIConstant.enquiryNotes}?${params}`);
  }

  getEnquiryStatsByAssignee(query: any): Observable<Stats[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<Stats[]>(`${APIConstant.enquiryStatsByAssignee}?${params}`);
  }
  getCampaignAreawiseEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.campaignAreawiseEnquiries}?${params}`);
  }
  getStatuswiseEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.statuswiseEnquiries}?${params}`);
  }
  getLeadEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.leadEnquiries}?${params}`);
  }
  getChannelwiseEnquiries(query: any): Observable<any[]> {
    const params = CommonUtility.convertObjectToParams(query);
    return this.baseService.get<any[]>(`${APIConstant.channelwiseEnquiries}?${params}`);
  }
  getEnquiryStatusNeedsToFollow(param: any) {
    return this.baseService.get<any[]>(`${APIConstant.enquiryStatusesNeedsToFollow}?academicYear=${param}`);
  }
}
