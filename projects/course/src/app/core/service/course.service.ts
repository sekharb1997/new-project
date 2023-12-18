import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { APIConstant } from "../constant";
import { Classroom, Course, Degree, Department, School } from "models";
import { catchError, mergeMap } from "rxjs/operators";

@Injectable({
    providedIn: "root",
})
export class CourseService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.course + "/");
    }

    getCourses() {
        return this.baseService.get<any>(`${APIConstant.course}/sys-admin/course/getall`);
    }

    getCourseClasses() {
        return this.baseService.get(`${APIConstant.course}/default/classes`);
    }

    getCourseSubjects() {
        return this.baseService.get(`${APIConstant.course}/default/subjects`);
    }

    deleteCourse(courseId: any) {
        return this.baseService.delete(`${APIConstant.course}/course-setup/delete?courseId=${courseId}`);
    }

    updateCourse(data: any) {
        return this.baseService.put(`${APIConstant.course}/course-setup/update`, data);
    }

    addCourse(data: any) {
        return this.baseService.post(`${APIConstant.course}/sys-admin/course/create`, data);
    }

    getClassesByCourseId(courseId: any) {
        return this.baseService.get(`${APIConstant.course}/grade-setup/by-courseid?courseId=${courseId}`);
    }

    getSubjectsByClassId(courseId: any, classId: any) {
        return this.baseService.get(`${APIConstant.course}/subject-setup?gradeId=${classId}&courseId=${courseId}`);
    }

    getChaptersBySubjectId(subjectId: any) {
        return this.baseService.get<any>(`${APIConstant.course}/chapter-setup?subjectSetupId=${subjectId}`);
    }

    addChapter(data: any) {
        return this.baseService.post(`${APIConstant.course}/chapter-setup/add`, data);
    }

    updateChapter(data: any) {
        return this.baseService.put(`${APIConstant.course}/chapter-setup/update`, data);
    }

    deleteClass(courseId: any, gradeId: any) {
        return this.baseService.delete(`${APIConstant.course}/grade-setup/delete?gradeId=${gradeId}&couseId=${courseId}`);
    }

    getTopicsByChapterId(chapterId: any) {
        return this.baseService.get<any>(`${APIConstant.course}/topic-setup/by-chapterId?chapterId=${chapterId}`);
    }

    deleteSubject(subjectId: any) {
        return this.baseService.delete(`${APIConstant.course}/subject-setup/delete?subjectSetupId=${subjectId}`);
    }

    deleteChapter(chapterId: any) {
        return this.baseService.delete(`${APIConstant.course}/chapter-setup/delete?chapterSetupId=${chapterId}`);
    }

    deleteTopic(chapterId: any, topicId: any) {
        return this.baseService.delete(`${APIConstant.course}/topic-setup/delete?topicSetupId=${topicId}&chapterId=${chapterId}`);
    }

    addClass(data: any) {
        return this.baseService.post(`${APIConstant.course}/grade-setup/add`, data);
    }

    updateClass(data: any) {
        return this.baseService.put(`${APIConstant.course}/grade-setup/update`, data);
    }

    addSubject(data: any) {
        return this.baseService.post(`${APIConstant.course}/subject-setup/add`, data);
    }

    updateSubject(data: any) {
        return this.baseService.put(`${APIConstant.course}/subject-setup/update`, data);
    }

    addTopic(data: any) {
        return this.baseService.post(`${APIConstant.course}/topic-setup/add`, data);
    }

    updateTopic(data: any) {
        return this.baseService.put(`${APIConstant.course}/topic-setup/update`, data);
    }

    uploadVideo(file: File, queryParams: any): Observable<any> {
        return this.baseService.put(`${APIConstant.basePath}/documents/uploadCourseVideo?${queryParams}`, null).pipe(
            mergeMap((response: any) => {
                return this.baseService.put(response.URL, file);
            })
        );
    }

    retrieveVideo(queryParams: any): Observable<any> {
        return this.baseService.get(`${APIConstant.basePath}/documents/retrieveCourseVideo?${queryParams}`);
    }
}
