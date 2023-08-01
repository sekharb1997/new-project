import { EmployeeMapping, StudentMapping} from 'models';
import { ProfileType } from "./enum/ProfileType";

export class UserBiometricMappingType {
    studentProfile: StudentMapping;
    profileType: ProfileType;
    isEditable: boolean;
    userBiometricId: number;
    employeeProfile: EmployeeMapping;
}
