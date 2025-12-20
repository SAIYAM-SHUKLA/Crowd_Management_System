import { Routes } from '@angular/router';
import { Dashboard } from './component/dashboard/dashboard';
import { Loginp } from './component/loginp/loginp';
import { CrowdEntries } from './component/crowd-entries/crowd-entries';
import { authGuard } from './auth-guard';

export const routes: Routes = [
    {path: 'dashboard', component: Dashboard, canActivate: [authGuard]},
    {path: '', component: Loginp},
    {path: 'crowd', component: CrowdEntries, canActivate: [authGuard]},
    // { path: '**', redirectTo: 'login' }s
    
];
