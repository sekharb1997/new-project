import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,
    security: `${apiPath}/security/users`,
    documentTemplateSetup: `${apiPath}/documents/templates/bySchool`,
    documentByCategory: `${apiPath}/documents/student-documents/categories`,
    updateDocumentTemplate: `${apiPath}/documents/templates`,
    templateVariables: `${apiPath}/documents/templates/variables`,
    studentDocuments: `${apiPath}/documents/student-documents`
};

export const PublicAPI = [];
