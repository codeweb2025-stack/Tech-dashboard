import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent } // ده بيخلي الـ Dashboard تظهر أول ما تفتحي الموقع
];