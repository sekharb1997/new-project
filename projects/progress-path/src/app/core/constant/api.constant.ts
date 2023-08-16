import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,
    progresspath: `${apiPath}/progresspath`,
    departments: `${apiPath}/hr/employees/departments`,
    progressPath:`${apiPath}/progresspath/taskdefinition/getAll/EmployeeProfileId`,
    searchCards:`${apiPath}/progresspath/taskdefinition/search`

};

export const PublicAPI = [];
