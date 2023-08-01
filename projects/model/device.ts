import { ShiftMapping } from 'models';

export class Device {
    id: number;
    deviceProfileId: number;
    orgCd: string;
    deviceId: string;
    deviceLocation: string;
    attendanceCategory: string;
    deviceModel: string;
    shiftMappingList: ShiftMapping[];
}
