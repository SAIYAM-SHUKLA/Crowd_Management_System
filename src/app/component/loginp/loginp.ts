import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../auth/auth';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-loginp',
  imports: [FormsModule,CommonModule],
  templateUrl: './loginp.html',
  styleUrl: './loginp.scss',
})
export class Loginp {
 email: any = '';
 password: string = '';
 errorMessage = signal('');

 constructor(
  
     private router: Router
 ) {}

  auth = inject(Auth);
  login() {
    

    if (!this.email || !this.password) {
      console.error("Email or password missing");
      return;
    }

    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.router.navigate(['/dashboard']);
        this.auth.setToken(res.token);
        
        this.password = '';
      },
      error: (err) => {
        console.error('Login Failed:', err);
         if (err.status === 401) {
        this.errorMessage.set("Invalid email or password");
      } else {
        this.errorMessage.set("Something went wrong. Try again.") ;
      }
      }
    });
  }



  spass: boolean = false;
  showpass() {
    this.spass = !this.spass;
  }



}
