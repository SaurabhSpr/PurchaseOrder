import { Routes } from '@angular/router';
import { UnauthorizedComponent } from './components/unauthorized/unauthorized.component';
import { OcrComponent } from './components/ocr/ocr.component';
import { Ocr1Component } from './components/ocr1/ocr1.component';
import { ScanDashboardComponent } from './components/scan-dashboard/scan-dashboard.component';
import { SearchComponent } from './components/search/search.component';
import { GetCustomerComponent } from './components/get-customer/get-customer.component';
import { ForesCustomerComponent } from './components/fores-customer/fores-customer.component';
import { ForesTestComponent } from './components/fores-test/fores-test.component';
import { PurchaseOrderComponent } from './components/purchase-order/purchase-order.component';
import { PoMainComponent } from './components/po-main/po-main.component';
import { LoginComponent } from './components/login/login.component';
import { AuthGuard } from './services/auth.guard';
import { PoComponent } from './components/po/po.component';
import { InvoiceComponent } from './components/invoice/invoice.component';
import { MainPageComponent } from './components/main-page/main-page.component';
import { Po2Component } from './components/po2/po2.component';


export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent},
    { path: 'unauthorized', component:UnauthorizedComponent },
    { path: 'ocr', component: OcrComponent, canActivate: [AuthGuard] },
    { path: 'ocr1', component: Ocr1Component, canActivate: [AuthGuard] },
    { path: 'scan-dashboard', component: ScanDashboardComponent, canActivate: [AuthGuard] },
    { path: 'get-customer', component: GetCustomerComponent, canActivate: [AuthGuard] },
    { path: 'fores-customer', component: ForesCustomerComponent, canActivate: [AuthGuard] },
    { path: 'fores-test', component: ForesTestComponent , canActivate: [AuthGuard]},
    { path: 'purchase-order', component: PurchaseOrderComponent, canActivate: [AuthGuard] },
    { path: 'po-main', component: PoMainComponent, canActivate: [AuthGuard]},
    { path: 'po', component: PoComponent, canActivate: [AuthGuard]},
    { path: 'invoice', component: InvoiceComponent, canActivate: [AuthGuard]},
    { path: 'main-page', component: MainPageComponent, canActivate: [AuthGuard]},
    { path: 'po2', component: Po2Component, canActivate: [AuthGuard]},
    { path: 'search', component: SearchComponent, canActivate: [AuthGuard] },
    { path: '**', redirectTo: '' },

    
    
];
