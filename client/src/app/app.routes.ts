import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Profile } from './pages/profile/profile';
import { DonorDashboard } from './pages/donor-dashboard/donor-dashboard';
import { DonationForm } from './pages/donation-form/donation-form';
import { DonationDetails } from './pages/donation-details/donation-details';
import { FoodList } from './pages/food-list/food-list';
import { FoodDetails } from './pages/food-details/food-details';
import { MyClaims } from './pages/my-claims/my-claims';
import { Volunteers } from './pages/volunteers/volunteers';
import { MyPickups } from './pages/my-pickups/my-pickups';
import { PickupDetails } from './pages/pickup-details/pickup-details';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminUsers } from './pages/admin-users/admin-users';
import { AdminDonations } from './pages/admin-donations/admin-donations';
import { AdminReports } from './pages/admin-reports/admin-reports';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'donor', component: DonorDashboard, canActivate: [authGuard], data: { roles: ['donor'] } },
  { path: 'donor/donations/new', component: DonationForm, canActivate: [authGuard], data: { roles: ['donor'] } },
  { path: 'donor/donations/:id/edit', component: DonationForm, canActivate: [authGuard], data: { roles: ['donor'] } },
  { path: 'donor/donations/:id', component: DonationDetails, canActivate: [authGuard], data: { roles: ['donor'] } },
  { path: 'ngo/food', component: FoodList, canActivate: [authGuard], data: { roles: ['ngo'] } },
  { path: 'ngo/food/:id', component: FoodDetails, canActivate: [authGuard], data: { roles: ['ngo'] } },
  { path: 'ngo/claims', component: MyClaims, canActivate: [authGuard], data: { roles: ['ngo'] } },
  { path: 'ngo/volunteers', component: Volunteers, canActivate: [authGuard], data: { roles: ['ngo'] } },
  { path: 'volunteer/pickups', component: MyPickups, canActivate: [authGuard], data: { roles: ['volunteer'] } },
  { path: 'volunteer/pickups/:id', component: PickupDetails, canActivate: [authGuard], data: { roles: ['volunteer'] } },
  { path: 'admin', component: AdminDashboard, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/users', component: AdminUsers, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/donations', component: AdminDonations, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/reports', component: AdminReports, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: '**', redirectTo: '' },
];
