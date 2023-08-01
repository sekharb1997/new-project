import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,

    security: `${apiPath}/security/users`,
    // assignRole: `/security/roles?roleName=SUPER_USER`,
    searchStudent: `${apiPath}/students/search`,
    studentBasicInfo: `${apiPath}/students/basicInfo`,

    searchEmployee: `${apiPath}/hr/employees/search`,
    allSecurityUser: `${apiPath}/security/users`,
    //deleteUser: `${apiPath}/security/users`,
    roles: `${apiPath}/security/roles`,
    configure: `${apiPath}/security/roles/configure`,
    nonUsers: `${apiPath}/security/non-users`,
    parentUsers: `${apiPath}/security/parent-users`,
    nonParentUsers: `${apiPath}/security/non-parent-users`,
    createAccount: `${apiPath}/security/parents/create-account-from-Spectrum`,
    deleteParent: `https://schooladminportal.com/auth/user-access`,
};

export const PublicAPI = [];
