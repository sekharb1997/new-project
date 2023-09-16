import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,
    progresspath: `${apiPath}/progresspath`,
    departments: `${apiPath}/hr/employees/departments`,
    progressPath:`${apiPath}/progresspath/taskdefinition/getAll/EmployeeProfileId`,
    searchCards:`${apiPath}/progresspath/taskdefinition/search`,
    statusByDepartment: `${apiPath}/progresspath/statusdefinition/getAll/ByDepartmentName`,
    deleteStatusByDepartment: `${apiPath}/progresspath/statusdefinition/DeleteStatus/ByDepartmentName`,
    defaultTaskStates: `${apiPath}/progresspath/statedefinition/GetAllDefaultTaskStates`,
    addStatus: `${apiPath}/progresspath/statusdefinition/AddStatus/ByDepartmentName`,
    updateStatus: `${apiPath}/progresspath/statusdefinition/UpdateStatus/ByDepartmentName`,
    getAllTasksStatisticsByEmployeeProfileId: `${apiPath}/progresspath/taskdefinition/task-statistics/by-empid`,
    getAllTasksStatisticsByDeptName: `${apiPath}/progresspath/taskdefinition/task-statistics/by-deptname`,
    employeeInfo: `${apiPath}/hr/employees`,
    getAllTasks: `${apiPath}/progresspath/taskdefinition/getAllTasks/EmployeeProfileId`,
    getCardHistory:`${apiPath}/progresspath/history/by-taskid`,
    getAgingReport: `${apiPath}/progresspath/taskdefinition/task-agingreport/by-empid`,
    searchProBoard: `${apiPath}/progresspath/taskdefinition/search`,
    tasksByDeptName: `${apiPath}/progresspath/taskdefinition/getAllTasks/responsibleTeam`,
    searchWithString: `${apiPath}/progresspath/taskdefinition/search`,
    advanceSearch: `${apiPath}/progresspath/taskdefinition/search`,
    addTask:`${apiPath}/progresspath/taskdefinition`,
    allSprints: `${apiPath}/progresspath/sprintdefinition/all-sprints`,
    sprint: `${apiPath}/progresspath/sprintdefinition`,
    getComments:`${apiPath}/progresspath/comments/`,
    postComments:`${apiPath}/progresspath/comments`
    
};

export const PublicAPI = [];
