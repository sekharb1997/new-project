import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { CRUDService, BaseService, CommonUtility, CommonConstant } from "projects/common/src/public-api";
import { APIConstant, PublicAPI } from "../constant";
import { Classroom, Course, Degree, Department, School } from "models";
import { catchError, map, mergeMap } from "rxjs/operators";
import { Images } from "@attendance-core";
import { HttpClient, HttpParams } from "@angular/common/http";

@Injectable({
    providedIn: "root",
})

export class ProgressPathService extends CRUDService<any> {
    constructor(protected baseService: BaseService,
        private http: HttpClient) {
        super(baseService, APIConstant.progresspath + "/");
    }





    getTaskDefByDeptName(departmentName) {
        return this.baseService.get<any>(`${APIConstant.tasksByDeptName}` + "?responsibleTeam=" + departmentName)
    }
    getAllEmployeeImages(): Observable<any> {
        return this.baseService.get<any>(`${APIConstant.basePath}/documents/allFilesInFolder?module=Employees`);
    }

    getAllFilesInFolder(taskId): Observable<any> {
        return this.baseService.get<any>(`${APIConstant.basePath}/documents/allFilesInFolder?module=ProgressPath&folderName=`+taskId);
    }

    getDepartments() {
        return this.baseService.get(`${APIConstant.departments}`);
    }

    getStatusByDepatment(department) {
        return this.baseService.get(`${APIConstant.statusByDepartment}?departmentName=${department}`);
    }

    deleteStatus(statusId, department) {
        return this.baseService.delete(`${APIConstant.deleteStatusByDepartment}?departmentName=${department}&statusId=${statusId}`);
    }

    getDefaultTaskStates() {
        return this.baseService.get(`${APIConstant.defaultTaskStates}`);
    }

    addStatus(data) {
        return this.baseService.post(`${APIConstant.addStatus}?departmentName=${data.departmentName}`, data);
    }

    updateStatus(data) {
        return this.baseService.put(`${APIConstant.updateStatus}?departmentName=${data.departmentName}&statusId=${data.statusId}`, data);
    }

    getMyTaskStatus(employeeProfileId) {
        return this.baseService.get(`${APIConstant.getAllTasksStatisticsByEmployeeProfileId}?assignedEmpId=${employeeProfileId}`);
    }

    getTeamTaskStatus(departmentName) {
        return this.baseService.get(`${APIConstant.getAllTasksStatisticsByDeptName}?deptName=${departmentName}`);
    }

    getEmployeeInfo(employeeProfileId: any): Observable<any> {
        return this.baseService.get<any>(`${APIConstant.employeeInfo}/basicInfo?employeeProfileId=` + employeeProfileId);
    }

    getAllTasksByEmployeeProfileId(employeeProfileId) {
        return this.baseService.get(`${APIConstant.getAllTasks}?assignedEmpId=${employeeProfileId}`);
    }

    getAllTasksByEmployeeProfileIdForDashboard(employeeProfileId) {
        return this.baseService.get(`${APIConstant.getAllTasks}?assignedEmpId=${employeeProfileId}`+'&isDashboard=true');
    }

    getAllTasksByDepartmentName(departmentName) {
        return this.baseService.get(`${APIConstant.getAllTasksByDepartmentName}?responsibleTeam=${departmentName}`+'&isDashboard=true');
    }
    getAgingReport(employeeProfileId) {
        return this.baseService.get(`${APIConstant.getAgingReport}?assignedEmpId=${employeeProfileId}`);
    }

    getAgingReportByDepartment(department) {
        return this.baseService.get(`${APIConstant.getAgingReportByDept}?departmentName=${department}`);
    }

    searchTaskWithInputText(searchString, departmentName) {

        return this.baseService.get(`${APIConstant.searchWithString}?searchString=` + searchString);
    }

    searchTasksWithInputObject(data, departmentName) {
        return this.baseService.post(`${APIConstant.advanceSearch}`, data);
    }

    addTask(input) {
        return this.baseService.post(`${APIConstant.addTask}`, input);
    }

    updateTask(input) {
        return this.baseService.put(`${APIConstant.addTask}`, input);
    }

    getAllSprintsData(department) {
        return this.baseService.get(`${APIConstant.allSprints}?departmentName=${department}`);
    }

    deleteSprint(sprintId) {
        return this.baseService.delete(`${APIConstant.sprint}?sprintId=${sprintId}`);
    }

    addSprint(data) {
        return this.baseService.post(`${APIConstant.sprint}`, data);
    }

    updateSprint(data) {
        return this.baseService.put(`${APIConstant.sprint}?sprintId=${data.sprintId}`, data);
    }

    getAllBacklogSprintTasks(department) {
        return this.baseService.get(`${APIConstant.backlogSprintTasks}?teamName=${department}`);
    }

    getAllSprintTasks(department) {
        return this.baseService.get(`${APIConstant.allSprintTasks}?teamName=${department}`);
    }

    moveFromBacklogToActive(taskId: any, sprintId: any) {
        return this.baseService.put(`${APIConstant.moveFromBacklogToActive}?taskId=${taskId}&sprintId=${sprintId}`, null);
    }

    moveFromActiveToBacklog(taskId: any) {
        return this.baseService.put(`${APIConstant.moveFromActiveToBacklog}?taskId=${taskId}`, null);
    }

    startSprint(data) {
        return this.baseService.put(`${APIConstant.startSprint}`, data);
    }

    getActiveSprint(department) {
        return this.baseService.get(`${APIConstant.activeSprint}?teamName=${department}`);
    }

    getIncompletedTasks(department, sprintId) {
        return this.baseService.get(`${APIConstant.incompletedTasks}?teamName=${department}&sprintId=${sprintId}`);
    }

    getAllEmployees() {
        return this.baseService.get('https://schooladminportal.com/spectrum-api/hr/employees/all')
    }
    getAllEmps(data:any){
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/hr/employees/all?employeeProfileId=${data}`)
    }



    getAllSprints() {
        return this.baseService.get("https://schooladminportal.com/spectrum-api/progresspath/sprintdefinition/all-sprints-bydeptname?departmentName=Developer")
    }

    getAllSprintsbydept(data: any) {
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/progresspath/sprintdefinition/all/completed?departmentName=${data}`)
    }

    getAllEmpData(department: any, sprintId: any, employeeProfileId: any) {
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/progresspath/sprintdefinition/all-tasks-bysprintid-byempid?departmentName=${department}&sprintId=${sprintId}&assignedEmpId=${employeeProfileId}`)
    }

    getAllDepts() {
        return this.baseService.get("https://schooladminportal.com/spectrum-api/hr/employees/departments?employeeProfileId=3567")
    }

    getALlTaskBySprint(data: number) {
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/all/bySprintId?sprintId=${data}`)

    }

    statisticdata(data: any) {

        // return this.baseService.get("https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/getalloverdue-reprts/by-departments",{params})
        return this.baseService.post(`https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/getalloverdue-reprts/by-departments`, data)
    }
    allDueandOverDue() {
        return this.baseService.get("https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/tasksDueAndOverduereport")
    }

    getOverDue(data: any) {
        // const encodedGreaterThan = encodeURIComponent(data);
        let params = new HttpParams().set('overDueDays', `%3E${data}`)
        return this.http.get('https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/getalloverduerange/by-departments', { params })
    }

    searchData(data: any) {
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/search-by/completed-tasks?searchBy=${data}`)
    }

    searchPopup(data: any) {
        return this.baseService.get(`https://schooladminportal.com/spectrum-api/progresspath/taskdefinition/search-by/completed-tasks${data}`)
    }

    addHolidays(data: any) {
        return this.baseService.post(`${APIConstant.addHolidays}`, data);
    }

    getAllocationReport(sprintId,department)
    {
        return this.baseService.get(`${APIConstant.allocationReport}?sprintId=`+sprintId+"&departmentName="+department);
    }
}

