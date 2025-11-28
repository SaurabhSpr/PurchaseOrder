import { ActivatedRouteSnapshot, CanActivate, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const allowedRoles = route.data['allowedRoles'] as string[];
    if (this.authService.hasRole(allowedRoles)) {
      return true;
    } else {
      // Redirect if access is denied
      this.router.navigate(['/scan-dashboard']);
      return false;
    }
  }
}
