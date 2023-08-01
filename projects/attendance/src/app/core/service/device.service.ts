import { Injectable } from '@angular/core';
import { APIConstant } from '@attendance-core';
import { ShiftMapping } from 'models';
import { BaseService, CommonUtility } from 'projects/common/src/public-api';
import { Device } from 'projects/model/device';
import { Observable } from 'rxjs';
import { UserBiometricMappingType } from "../../../../../model/user-biometric-mapping";

@Injectable({
  providedIn: 'root'
})
export class DeviceService {

  constructor(protected baseService: BaseService) { }

  getDevices(): Observable<Device[]> {
    return this.baseService.get<Device[]>(`${APIConstant.devices}`);
  }

  addDeviceSetup(device: Device): Observable<Device> {
    return this.baseService.post(APIConstant.devices, device);
  }

  updateDeviceSetup(device: Device): Observable<Device> {
    return this.baseService.put(`${APIConstant.devices}`, device);
  }

  deleteDeviceSetup(deviceProfileId: number): Observable<any> {
    const params = CommonUtility.convertObjectToParams({ deviceProfileId });
    return this.baseService.delete(`${APIConstant.devices}?${params}`);
  }

  getBiometricShiftMapping(deviceProfileId: number): Observable<ShiftMapping[]> {
    const params = CommonUtility.convertObjectToParams({ deviceProfileId });
    return this.baseService.get(`${APIConstant.shiftMapping}?${params}`);
  }

  addBiometricShiftMapping(deviceProfileId: number, shiftId: number, device: Device): Observable<ShiftMapping> {
    const params = CommonUtility.convertObjectToParams({ deviceProfileId, shiftId });
    return this.baseService.post(`${APIConstant.shiftMapping}?${params}`, device);
  }

  deleteBiometricShiftMapping(id: number): Observable<any> {
    const params = CommonUtility.convertObjectToParams({ id });
    return this.baseService.delete(`${APIConstant.shiftMapping}?${params}`);
  }

  updateShiftMappingSetup(deviceProfileId: number, shiftIds: number[]): Observable<ShiftMapping[]> {
    const params = CommonUtility.convertObjectToParams({ deviceProfileId });
    return this.baseService.put(`${APIConstant.shiftMapping}?${params}`, shiftIds);
  }

    getUserBiometricMappingByClassroomId(profileType: string, classroomId: number, department: string, showNotMapped: boolean):
        Observable<UserBiometricMappingType[]> {
          let params;
          if(profileType == "Employee")
          {
            params = CommonUtility.convertObjectToParams({ profileType, department, showNotMapped });
          }
          else
          {
            params = CommonUtility.convertObjectToParams({ profileType, classroomId, showNotMapped });
          }
        return this.baseService.get<UserBiometricMappingType[]>(`${APIConstant.biometricUserMapping}?${params}`);
    }

    updateBiometricUserMapping(biometricUserMapping: any): Observable<any> {
        return this.baseService.put<any>(`${APIConstant.biometricUserMapping}`, biometricUserMapping);
    }
}
