import { Routes } from '@angular/router';
import { Dashboard } from './component/dashboard/dashboard';
import { Loginp } from './component/loginp/loginp';
import { CrowdEntries } from './component/crowd-entries/crowd-entries';

export const routes: Routes = [
    {path: 'dashboard', component: Dashboard},
    {path: '', component: Loginp},
    {path: 'crowd', component: CrowdEntries}
    
];
