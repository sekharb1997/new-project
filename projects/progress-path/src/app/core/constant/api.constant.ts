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
    updateStatus: `${apiPath}/progresspath/statusdefinition/UpdateStatus/ByDepartmentName`
};

export const PublicAPI = [];
