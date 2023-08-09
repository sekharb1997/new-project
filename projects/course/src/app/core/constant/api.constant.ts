import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,

    course: `${apiPath}/onlineclasses`,
};

export const PublicAPI = [];
