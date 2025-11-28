import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.auth.isLoggedIn()) {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  }
}


// export const authGuard: CanActivateFn = (route, state) => {
//   const router = inject(Router);
//   const token = localStorage.getItem('token');
//   const role = localStorage.getItem('role'); // Your app already stores the user's role

//   if (!token) {
//     router.navigate(['/scan-dashboard']);
//     return false;
//   }

//   const allowedRoles = route.data?.['roles'] as string[] | undefined;
//   if (allowedRoles && role) {
//     if (allowedRoles.includes(role)) {
//       return true; // ✅ User's role is allowed
//     } else {
//       router.navigate(['/unauthorized']); // 🚨 Redirect to unauthorized page
//       return false;
//     }
//   }

//   return true; // 🔓 Allow access if no roles defined
// };
