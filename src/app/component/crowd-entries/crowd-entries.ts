import { Component, inject, signal } from '@angular/core';
import { Sidebar } from '../../layouts/sidebar/sidebar';
import { Vars } from '../../services/vars';
import { Crowdservices } from '../../services/crowdservices';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-crowd-entries',
  imports: [Sidebar, CommonModule],
  templateUrl: './crowd-entries.html',
  styleUrl: './crowd-entries.scss',
})
export class CrowdEntries {
  vars = inject(Vars);
  crowdservices = inject(Crowdservices);
  
  crowdData = signal<any[]>([]);

  loadcrowddata(){
    this.isLoading.set(true);
    // console.log("we are on crowd-entries.ts thsi funtion is running")
    this.crowdservices.getcrowddata(this.vars.siteId,this.vars.fromUtc,this.vars.toUtc).subscribe({
      next: (res) => {
        this.crowdData.set(res.records);
        this.isLoading.set(false);
        // console.log("this is the crowd data" ,this.crowdData())
      },
      error: (err) =>{
        this.isLoading.set(false);
        console.log(err)
      }
    });
    
    

    

    

  }
  ngOnInit(): void {
    this.loadcrowddata();
  }









  

currentPage = 1;
rowsPerPage = 10;

get totalPages(): number {
  return Math.ceil(this.crowdData().length / this.rowsPerPage);
}

get paginatedData() {
  const data = this.crowdData();
  const start = (this.currentPage - 1) * this.rowsPerPage;
  const end = start + this.rowsPerPage;
  return data.slice(start, end);
}

get pages(): number[] {
  return Array.from({ length: this.totalPages }, (_, i) => i + 1);
}





goToPage(page: number) {
  this.currentPage = page;
}

nextPage() {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
  }
}

prevPage() {
  if (this.currentPage > 1) {
    this.currentPage--;
  }
}




//page load
isLoading = signal<boolean>(false);



}
