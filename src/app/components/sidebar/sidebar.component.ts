import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MegaMenuModule } from 'primeng/megamenu';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'primeng/avatar';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [MegaMenuModule, ButtonModule, CommonModule, AvatarModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  isMobileView: boolean = false; // Flag to check if the view is mobile
  isSidebarVisible: boolean = false; // Flag to toggle sidebar visibility
  isSidebarShow=false;
  
  isSidebarCollapsed = false;
  @Output() linkClicked = new EventEmitter<void>();

private destroy$ = new Subject<void>();
  constructor(private router: Router,private authService: AuthService) {}
ngOnInit() {

}

ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSidebarLinkClick() {
  if (this.isMobileView) {
    this.isSidebarVisible = false; // Automatically close sidebar on mobile
  }
}
  // Listen for window resize events to update the view
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkView();
  }

  // Method to check if the view is mobile or desktop
  checkView() {
    this.isMobileView = window.innerWidth <= 768; // Adjust the breakpoint as needed
    console.log('isMobileView:', this.isMobileView);
  console.log('isSidebarVisible:', this.isSidebarVisible);
    if (!this.isMobileView) {
      this.isSidebarVisible = true; // Always show sidebar on desktop
    } else {
      this.isSidebarVisible = false; // Hide sidebar by default on mobile
    }
  }

  // Method to toggle the sidebar visibility
  toggleSidebar() {
    this.isSidebarShow = !this.isSidebarShow;
    console.log('isSidebarShow (after toggle):', this.isSidebarShow);
  }

    navigateToFetchAI() {
      this.router.navigate(['/scan-dashboard']);
      this.linkClicked.emit(); // 🔹 Notify parent (AppComponent)
    }

    navigateToGetCustomer() {
      this.router.navigate(['/get-customer']);
      this.linkClicked.emit(); // 🔹 Notify parent (AppComponent)
    }

    navigateToGetForesCustomer() {
      this.router.navigate(['/fores-customer']);
      this.linkClicked.emit(); // 🔹 Notify parent (AppComponent)
    }

    navigateToGetPurchaseOrder() {
      this.router.navigate(['/purchase-order']);
      this.linkClicked.emit(); // 🔹 Notify parent (AppComponent)
    }
    navigateToGetPurchaseOrderMain() {
      this.router.navigate(['/po-main']);
      this.linkClicked.emit(); // 🔹 Notify parent (AppComponent)
    }
    logout() {
  this.authService.logout();
  this.router.navigate(['/login']);
  }

}
