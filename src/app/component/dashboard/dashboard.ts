import { Component, computed, effect, Inject, inject, Injectable, numberAttribute, signal } from '@angular/core';
import { Sidebar } from '../../layouts/sidebar/sidebar';
import { Auth } from '../../auth/auth';
import { DashboardServices } from '../../services/dashboardServices';
import { FormsModule } from '@angular/forms';

import { Graphservices } from '../../services/graphservices';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Vars } from '../../services/vars';
import { Socketservices } from '../../services/socketservices';
import { CommonModule } from '@angular/common';
import { NotificationPanel } from '../../layouts/notification-panel/notification-panel';

Chart.register(...registerables);



@Component({
  selector: 'app-dashboard',
  imports: [Sidebar, FormsModule, CommonModule, NotificationPanel],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
// @Injectable()
export class Dashboard {
  Math = Math;
  dashboardService = inject(DashboardServices);
  graphservices = inject(Graphservices);
  sites = signal<Array<any>>([]);
  //till here to undo
  vars = inject(Vars);
  // selectedSiteId: string = '';



   ngOnInit(): void {
    
    this.loadSites();
  }

  loadSites() {
    this.dashboardService.loadSites().subscribe({
      next: (res) => {
        this.sites.set(res);
        // console.log('Loaded sites in the variable site:', this.sites);
      },
      error: (err) => {
        console.error('Error loading sites:', err);
      }
    });}















    // fromUtc!: string;
    // toUtc!: string;
    


 
   setUtcRangeForDay(day: any): void {
  
  const selectedDate = new Date(day);

  
  selectedDate.setHours(0, 0, 0, 0);
  this.vars.fromUtc = String(selectedDate.getTime());

  
  const endOfDay = new Date(selectedDate);
  endOfDay.setHours(23, 59, 59, 999);
  this.vars.toUtc = String(endOfDay.getTime());
}




averageDwellTime = signal(0);
oneDayagoDtime = signal(0);

onDayChange(): void {
  
  

  this.dashboardService
    .loadDwellTime(this.vars.fromUtc, this.vars.toUtc, this.vars.siteId)
    .subscribe({
      next: (res) => {
        this.averageDwellTime.set(res.avgDwellMinutes);
        // console.log('Average Dwell Time:', this.averageDwellTime());
      },
      error: (err) => {
        console.error('Error loading dwell time data:', err);
      }
    });

    const onedayagofromUtc = String((Number(this.vars.fromUtc)) - 60*60*24*1000)
    const onedayagotoUtc = String((Number(this.vars.toUtc)) - 60*60*24*1000)

    this.dashboardService
    .loadDwellTime(onedayagofromUtc, onedayagotoUtc, this.vars.siteId)
    .subscribe({
      next: (res) => {
        this.oneDayagoDtime.set(res.avgDwellMinutes);
        // console.log('Average Dwell Time: one day ago ~~~~~~~~~~', this.oneDayagoDtime());
      },
      error: (err) => {
        console.error('Error loading dwell time data:', err);
      }
    });
}





footfallCount = signal(0);
onedayagofootfall = signal(0);
getFootfallData(): void {
  this.dashboardService
    .loadFootfallData(this.vars.fromUtc, this.vars.toUtc, this.vars.siteId).subscribe({
      next: (res) => {
        
        this.footfallCount.set(res.footfall);
        // console.log('Total Footfall:', this.footfallCount());
      },
      error: (err) => {
        console.error('Error loading footfall data:', err);
      }
    }); 

   const onedayagofromUtc = String((Number(this.vars.fromUtc)) - 60*60*24*1000)
   const onedayagotoUtc = String((Number(this.vars.toUtc)) - 60*60*24*1000)

   this.dashboardService.loadFootfallData(onedayagofromUtc,onedayagotoUtc,this.vars.siteId).subscribe({
    next: (res) => {
      this.onedayagofootfall.set(res.footfall);
      // console.log('lastday footfall:', this.onedayagofootfall());
    },
    error: (err) =>{
      console.error(err);
    }
   });

   

  
  
  }


    
    
    clickfortest(day: any){
      this.setUtcRangeForDay(day)
      this.getFootfallData();
      this.loadOccupancyData()
      this.loadDemographicsData();
      this.onDayChange();
      
    }

    onSitechange(){
      if(!this.vars.fromUtc){
        return;
      }
      this.getFootfallData();
      this.loadOccupancyData()
      this.loadDemographicsData();
      this.onDayChange();
    }

    









    

  chartData = signal<{
  labels: string[];
  values: number[];
}>({
  labels: [],
  values: []
});
    loadOccupancyData(): void {
  this.graphservices
    .loadOccupancyData(this.vars.fromUtc, this.vars.toUtc, this.vars.siteId).subscribe({
      next: (res) => {
        

       const labels = res.buckets.map((entry: any) => {
  const raw = entry.local; 

  const [datePart, timePart] = raw.split(' ');
  const [day, month, year] = datePart.split('/').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);

  const date = new Date(year, month - 1, day, hour, minute, second);

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
});
        
        



        const values = res.buckets.map((entry: any) => entry.avg);  
        this.chartData.set({ labels, values });
        // console.log('Occupancy Data:', this.chartData());
      },
      error: (err) => {
        console.error('Error loading occupancy data:', err);
      }
    }); 
  }





  

public chart!: Chart;
data = this.chartData();


constructor() {
  effect(() => {
    const data = this.chartData(); 

    this.config.data.labels = data.labels;
    this.config.data.datasets[0].data = data.values;

    this.chart?.update(); 
  });

   effect(() => {
    const demographdata = this.demographicsData(); 
    this.demographConfig.data.labels = demographdata.local;
    this.demographConfig.data.datasets[0].data = demographdata.men;
    this.demographConfig.data.datasets[1].data = demographdata.women;

    this.demographChart?.update();
   });

 effect(() => {
    const men = this.menPercentage();       
    const women = this.womenPercentage();   

    this.pieConfig.data.datasets[0].data = [men, women];

    this.pieChart?.update();
  });
}


public config: ChartConfiguration<'line'> = {
  type: 'line',
   options: {
    responsive: true,
    maintainAspectRatio: false
  },
  data: {
    labels: [],
    datasets: [
      {
        label: 'Occupancy',
        data: [],
        tension: 0.4,
        backgroundColor: '#47B2B080'
      }
    ]
  }
};


ngAfterViewInit() {
  this.chart = new Chart('myChart', this.config);
  this.demographChart = new Chart('demographChart', this.demographConfig);
      this.pieChart = new Chart(
      'pieChart',
      this.pieConfig
    );
}

  










demographicsData = signal<{
  local: string[];
  men: number[];
  women: number[];
}>({  
  local: [],
  men: [],
  women: []
});
loadDemographicsData(): void {
  this.graphservices
    .loadDemographicData(this.vars.fromUtc, this.vars.toUtc, this.vars.siteId).subscribe({ 
      next: (res) => {

        // const local = res.buckets.map((entry: any) => entry.local);



        const local = res.buckets.map((entry: any) => {
  const raw = entry.local; 

  const [datePart, timePart] = raw.split(' ');
  const [day, month, year] = datePart.split('/').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);

  const date = new Date(year, month - 1, day, hour, minute, second);

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
});

        
        const men = res.buckets.map((entry: any) => entry.male);
        const women = res.buckets.map((entry: any) => entry.female);
        this.demographicsData.set({ local ,men , women });
        // console.log('Demographic Data:', this.demographicsData());
      },
      error: (err) => {
        console.error('Error loading demographic data:', err);
      }
    }); 
  }

  public demographChart!: Chart;
  demographdata = this.demographicsData();




   public  demographConfig: ChartConfiguration<'line'> = {
    type: 'line',
     options: {
    responsive: true,
    maintainAspectRatio: false
  },
    data: {
      labels: [],
      datasets: [
        {
          label: 'Men',
          data: [],
          borderColor: '#2A7F7D99',  
          tension: 0.4
        },
        {
          label: 'women',
          data: [],
          borderColor: '#47B2B080',
          tension: 0.4
        }
      ]
    }
  };




  
menSum = computed(() =>
  this.demographicsData().men.reduce((sum, v) => sum + v, 0)
);
womenSum = computed(() =>
  this.demographicsData().women.reduce((sum, v) => sum + v, 0)
);
totalSum = computed(() =>
  this.menSum() + this.womenSum()
);
menPercentage = computed(() =>
  this.totalSum() ? (this.menSum() / this.totalSum()) * 100 : 0
);
womenPercentage = computed(() =>
  this.totalSum() ? (this.womenSum() / this.totalSum()) * 100 : 0
);  




pieChart!: Chart;
  pieConfig: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['Men', 'Women'],
      datasets: [
        {
          data: [],
          backgroundColor: ['#2F8F8B', '#4FB7B3'],
        borderWidth: 0,
        
        spacing: 3  
        }
      ]
    },
    options: {
      responsive: true
    }
  };










  

 soc = inject(Socketservices);

  liveOccupancy = computed(() => {
    return this.soc.liveOccupancy();
  });



  

  percentChangeinDwell = computed(() => {
  const oldVal = this.oneDayagoDtime();
  const newVal = this.averageDwellTime();

  if (oldVal === 0) return 0;

  return ((newVal - oldVal) / oldVal) * 100;
});


  percentChangeinFootfall = computed(() => {
  const oldVal = this.onedayagofootfall();
  const newVal = this.footfallCount();

  if (oldVal === 0) return 0;

  return ((newVal - oldVal) / oldVal) * 100;
});







showNotifications = false;

toggleNotifications() {
  this.showNotifications = !this.showNotifications;
}






 

}
  


