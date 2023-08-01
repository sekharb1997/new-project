import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";

import {Chapter, SchoolSubject, Shift, Topic} from 'models';
import { Observable } from "rxjs";
import {APIConstant} from "../constant/api.constants";

@Injectable({
    providedIn: "root",
})
export class LmsChaptersClassroomSubjectService extends CRUDService<SchoolSubject> {



    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.lms + '/');
    }

    getChapters(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.chapter}?${query}`);
    }

    getTopics(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.topics}?${query}`);
    }

    addChapter(chapter: Chapter): Observable<Chapter> {
        return this.baseService.post(APIConstant.chapter, chapter);
    }


    addTopic(chapter: Chapter): Observable<Chapter> {
        return this.baseService.post(APIConstant.topics, chapter);
    }

    updateChapter(chapter: Chapter): Observable<Chapter> {
        return this.baseService.put(`${APIConstant.chapter}?classroomId=${chapter?.classroomId}&subjectId=${chapter?.subjectId}`, chapter);
    }

    updateTopic(topic: Topic): Observable<Topic> {
        return this.baseService.put(`${APIConstant.topics}`, topic);
    }

    deleteTopic(topicId: any): Observable<any> {
        return this.baseService.delete(`${APIConstant.topics}?topicId=${topicId}`);
    }

    deleteChapter(chapterId: any): Observable<any> {
        return this.baseService.delete(`${APIConstant.chapter}?chapterId=${chapterId}`);
    }


}
