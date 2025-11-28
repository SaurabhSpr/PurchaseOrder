import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from "./components/header/header.component";
import { SidebarComponent } from "./components/sidebar/sidebar.component";
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  isMobileView: boolean = false; // Flag to check if the view is mobile
  isSidebarVisible: boolean = false; // Flag to toggle sidebar visibility
  isLoggedIn = false;
  showLayout = true; // ✅ show/hide sidebar + header

  private destroy$ = new Subject<void>();
  constructor(private router: Router,private authService: AuthService) {}

  ngOnInit() {
    // const token = localStorage.getItem('token');
    // if (token) {
    //   this.router.navigate(['/questions']);
    // }
    this.checkView(); // Check the view on component initialization

    // ✅ Listen to route changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.showLayout = !(event.url === '/login');
      }
    });
    
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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
    this.isSidebarVisible = !this.isSidebarVisible;
    console.log('isSidebarVisible (after toggle):', this.isSidebarVisible);
  }
  onSidebarLinkClick() {
  if (this.isMobileView) {
    this.isSidebarVisible = false; // Automatically close sidebar on mobile
  }
}
}
