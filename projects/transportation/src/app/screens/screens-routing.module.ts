import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ScreensComponent } from './screens.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AuthGuard } from 'projects/common/src/public-api';
import { BusConfigComponent } from './bus-config/bus-config.component';
import { BusStopsComponent } from './bus-stops/bus-stops.component';
import { BusConfigurationComponent } from './bus-config/bus-configuration/bus-configuration.component';
import { BusRouteComponent } from './routes/routes.component';
import { AddEditBusRouteComponent } from '../shared/components/add-edit-busRoute/add-edit-busRoute.component';
import { AddEditBusRouteConfigComponent } from '../shared/components/add-edit-busRouteConfig/add-edit-busRouteConfig.component';
import { BusTripComponent } from './trips/trips.component';
import { AddEditBusProfleComponent } from '../shared/components/add-edit-busProfile/add-edit-busProfile.component';
import { AddEditBusMaintenanceComponent } from '../shared/components/add-edit-maintenance/add-edit-maintenance.component';
import { AddEditBusInsuranceComponent } from '../shared/components/add-edit-insurance/add-edit-insurance.component';
import { TripConfigurationComponent } from './trips/bus-configuration/trip-configuration.component';
import { AddEditBusTripComponent } from '../shared/components/add-edit-trip/add-edit-trip.component';
import { StudentMappingComponent } from './student-mapping/student-mapping.component';
import { FareComponent } from './fare/fare.component';
import { AddStudentTripMappingComponent } from './student-mapping/add-edit/add-edit.component';
import { ViewTripDetailsComponent } from '../shared/components/view-trip-details/view-trip-details.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: '', redirectTo: 'bus/config', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            { path: "bus/config", component: BusConfigComponent },
            { path: "bus/stops", component: BusStopsComponent },
            { path: "bus/routes", component: BusRouteComponent },
            { path: "bus/trips", component: BusTripComponent },
            { path: "bus/student/preferences", component: StudentMappingComponent },
            { path: "bus/fare", component: FareComponent },
            { path: "bus/student/add", component: AddStudentTripMappingComponent },
            {
                path: "reports",
                loadChildren: () => import("./reports/reports.module").then(m => m.ReportsModule),
            },
            {
                path: "bus/student/mapping",
                loadChildren: () => import("./student-trip-mapping/student-trip-mapping.module").then(m => m.StudentTripMappingModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, DashboardComponent, BusConfigComponent, BusStopsComponent,
    BusConfigurationComponent, BusRouteComponent, AddEditBusRouteComponent, AddEditBusRouteConfigComponent, BusTripComponent, AddEditBusProfleComponent,
    AddEditBusMaintenanceComponent, AddEditBusInsuranceComponent, TripConfigurationComponent, AddEditBusTripComponent,FareComponent,StudentMappingComponent, AddStudentTripMappingComponent, ViewTripDetailsComponent];

export const ScreensEntryComponents = [];
