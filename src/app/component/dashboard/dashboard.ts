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
      this.isLoading.set(true); 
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
        this.isLoading.set(false);
        // console.log('Occupancy Data:', this.chartData());
      },
      error: (err) => {
        this.isLoading.set(false);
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
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#374151',
          font: {
            size: 13,
            weight: 600,
          },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#fff',
        bodyColor: '#e5e7eb',
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280',
          font: { size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#e5e7eb',
          // borderDash: [4, 4] as const,
        },
        ticks: {
          color: '#6b7280',
          font: { size: 12 },
        },
      },
    },
  },
  data: {
    labels: [],
    datasets: [
      {
        label: 'Occupancy',
        data: [],
        fill: true,
        tension: 0.45,

        borderColor: '#47B2B0',
        borderWidth: 3,

        backgroundColor: (ctx) => {
          const chart = ctx.chart;
          const { ctx: canvasCtx, chartArea } = chart;

          if (!chartArea) return '#47B2B080';

          const gradient = canvasCtx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );

          gradient.addColorStop(0, 'rgba(71,178,176,0.45)');
          gradient.addColorStop(1, 'rgba(71,178,176,0.05)');

          return gradient;
        },

        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#47B2B0',
        pointBorderColor: '#47B2B0',
        pointBorderWidth: 2,
      },
    ],
  },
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




   public demographConfig: ChartConfiguration<'line'> = {
  type: 'line',
  options: {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#374151',
          font: {
            size: 13,
            weight: 600,
          },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#fff',
        bodyColor: '#e5e7eb',
        padding: 12,
        cornerRadius: 8,
        displayColors: true, // show color box for each line
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#6b7280',
          font: { size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#e5e7eb',
        },
        ticks: {
          color: '#6b7280',
          font: { size: 12 },
        },
      },
    },
  },
  data: {
    labels: [],
    datasets: [
  {
    label: 'Men',
    data: [],
    fill: true,
    tension: 0.45,

    borderColor: '#2A7F7D',
    borderWidth: 3,

    backgroundColor: (ctx) => {
      const chart = ctx.chart;
      const { ctx: canvasCtx, chartArea } = chart;
      if (!chartArea) return 'rgba(42,127,125,0.04)';

      const gradient = canvasCtx.createLinearGradient(
        0,
        chartArea.top,
        0,
        chartArea.bottom
      );

      gradient.addColorStop(0, 'rgba(42,127,125,0.2)');
      gradient.addColorStop(1, 'rgba(42,127,125,0.01)');
      return gradient;
    },

    pointRadius: 4,
    pointHoverRadius: 6,
    pointBackgroundColor: '#2A7F7D',
    pointBorderColor: '#2A7F7D',
    pointBorderWidth: 2,
  },
  {
    label: 'Women',
    data: [],
    fill: true,
    tension: 0.45,

    borderColor: '#47B2B0',
    borderWidth: 3,

    backgroundColor: (ctx) => {
      const chart = ctx.chart;
      const { ctx: canvasCtx, chartArea } = chart;
      if (!chartArea) return 'rgba(71,178,176,0.04)';

      const gradient = canvasCtx.createLinearGradient(
        0,
        chartArea.top,
        0,
        chartArea.bottom
      );

      gradient.addColorStop(0, 'rgba(71,178,176,0.05)');
      gradient.addColorStop(1, 'rgba(71,178,176,0.01)');
      return gradient;
    },

    pointRadius: 4,
    pointHoverRadius: 6,
    pointBackgroundColor: '#47B2B0',
    pointBorderColor: '#47B2B0',
    pointBorderWidth: 2,
  },
],
  },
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





//for loding 

isLoading = signal<boolean>(false);






 

}
  


