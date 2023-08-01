import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,
    employeeStrength: `${apiPath}/hr/employees/current-strength`,
    studentStrength: `${apiPath}/students/current-strength`,
    studentAttendance: `${apiPath}/attendance/students/percentage`,
    employeeAttendance: `${apiPath}/attendance/employees/percentage`,
    endpoints: `${apiPath}/school/setup/status`
};

export const PublicAPI = [];
