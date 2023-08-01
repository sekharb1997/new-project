import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { APIConstant, Images } from "../constant";
import {
    MemberSearchResult, Member, MemberInfo, MemberSummary,
    APIPagedResponse, MemberPunch
} from "models";
import { catchError, mergeMap } from 'rxjs/operators';
import { CRUDService, BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class MemberService extends CRUDService<Member>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.members);
    }

    smartsearch(seach: string): Observable<MemberSearchResult[]> {
        const params = CommonUtility.convertObjectToParams({ searchString: seach });
        return this.baseService.get<MemberSearchResult[]>(`${APIConstant.memberSearch}?${params}`);
    }

    basicInfo(memberId: number): Observable<MemberInfo> {
        return this.baseService.get<MemberInfo>(`${APIConstant.members}${memberId}/basicInfo`);
    }

    summary(memberId: number): Observable<MemberSummary> {
        return this.baseService.get<MemberSummary>(`${APIConstant.members}${memberId}/summary`);
    }

    punchData(memberId: number, params: { [key: string]: any }): Observable<APIPagedResponse<MemberPunch>> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        return this.baseService.get<APIPagedResponse<MemberPunch>>(`${APIConstant.members}${memberId}/punchData?${queryParams}`);
    }

    checkMemberCheckedIn(memberId: number): Observable<MemberPunch> {
        return this.baseService.get<MemberPunch>(`${APIConstant.members}${memberId}/punchData/isMemberChekedIn`);
    }

    checkedIn(memberId: number, params: { [key: string]: string }): Observable<MemberPunch> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        return this.baseService.post(`${APIConstant.members}${memberId}/checkIn?${queryParams}`, null);
    }

    checkedOut(memberId: number, params: { [key: string]: string }): Observable<MemberPunch> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        return this.baseService.put(`${APIConstant.members}${memberId}/checkout?${queryParams}`, null);
    }

    getImage(memberId: number): Observable<string> {
        const queryParams = CommonUtility.convertObjectToParams({
            fileName: memberId,
            httpMethod: 'GET'
        })
        return this.baseService.getWithResponseType<string>(`${APIConstant.members}${memberId}/image?${queryParams}`, "text").pipe(
            catchError(() => of(Images.user))
        );
    }

    uploadImage(memberId: number, file: File): Observable<any> {
        const queryParams = CommonUtility.convertObjectToParams({
            httpMethod: 'PUT',
            contentType: file.type
        })
        return this.baseService.getWithResponseType<string>(`${APIConstant.members}${memberId}/image?${queryParams}`, "text").pipe(
            mergeMap((url: string) => {
                return this.baseService.put(url, file);
            })
        );
    }

    activeMemberCount(): Observable<number> {
        return this.baseService.getWithResponseType(APIConstant.memberActiveCount, "text");
    }

}