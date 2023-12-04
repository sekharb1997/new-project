import { Injectable } from '@angular/core';
import { Exam, ExamSchedule, ExamScheduleList, Test } from 'models';
import { CRUDService, BaseService, CommonUtility } from 'projects/common/src/lib';
import { Observable } from 'rxjs';
import { APIConstant } from '../constant';

@Injectable({
  providedIn: 'root'
})
export class ExaminationService extends CRUDService<Exam> {

  constructor(protected baseService: BaseService) {
    super(baseService, APIConstant.exams + "/");
  }

  getExaminationByClassroom(params: { classroomId: number, status: boolean }): Observable<Exam[]> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.exams}?${query}`);
  }

  getExamByClassroomAcademicYear(params: { classroomId: number, academicYear: any }): Observable<Exam[]> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.exams}?${query}`);
  }

  getExaminationSchedule(params: any): Observable<ExamScheduleList> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.examSchedule}?${query}`);
  }

  GetReportCardSetupForClassroomAndExamType(params: any): Observable<any> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.reportCardSetup}?${query}`);
  }

  generateProgressReport(params: any): Observable<any> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.progressReport}?${query}`);
  }

  getProgressReport = (params: any) => {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.generateProgressReport}?${query}`);
  }

  changeTestOrder(params: any): Observable<void> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.put(`${APIConstant.changeTestOrder}?${query}`, {});
  }

  changeExamOrder(params: any): Observable<void> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.put(`${APIConstant.changeExamOrder}?${query}`, {});
  }

  createSchedule(body: any): Observable<ExamScheduleList> {
    return this.baseService.post(`${APIConstant.examSchedule}`, body);
  }

  addTest(body: Test): Observable<Test> {
    return this.baseService.post(`${APIConstant.tests}`, body);
  }

  updateTest(body: Test): Observable<Test> {
    return this.baseService.put(`${APIConstant.tests}`, body);
  }

  updateExam(body: Exam): Observable<Exam> {
    return this.baseService.put(`${APIConstant.exams}`, body);
  }

  publishSchedule(examId: number): Observable<Exam> {
    const params = {
      item: 'Schedule',
      examId
    }
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.put(`${APIConstant.publish}?${query}`, {});
  }

  deleteExaminationSchedule(params: any): Observable<boolean> {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.delete(`${APIConstant.examSchedule}?${query}`);
  }

  updateExaminationSchedule(body: ExamSchedule): Observable<ExamSchedule> {
    return this.baseService.put(`${APIConstant.examSchedule}`, body);
  }

  deleteExam(examId: any): Observable<any> {
    return this.baseService.delete(`${APIConstant.deleteExam}?examId=${examId}`);
  }

  deleteTest(testId: any): Observable<any> {
    return this.baseService.delete(`${APIConstant.deleteExam}/tests?testId=${testId}`);
  }

  getExams(classroomId) {
    return this.baseService.get(`${APIConstant.exams}?classroomId=${classroomId}&status=true`);
  }

  copyExamSetup(data) {
    return this.baseService.post(`${APIConstant.copyExamSetup}?examIds=${data.examId}&classroomIds=${data.classroomIdList}`, null);
  }

  copyExamScheduleSetup(data) {
    return this.baseService.post(`${APIConstant.copyExamScheduleSetup}?examId=${data.examId}&classroomIds=${data.classroomIdList}`, null);
  }

  getPredictedScheduleByExamId(data) {
    return this.baseService.post(`${APIConstant.predictedSchedule}`, data);
  }

  getHolidays(date, classroomId) {
    return this.baseService.get<any>(`${APIConstant.getHolidays}?classroomId=${classroomId}&date=${date}`);
  }

  getStudentMarks(examId: any, classroomId: number) {
    return this.baseService.get(`https://schooladminportal.com/spectrum-api/academics/marks/byclassroomId?examId=${examId}&classroomId=${classroomId}`)
  }
}
