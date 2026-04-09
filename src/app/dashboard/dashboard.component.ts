import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { DataService } from '../services/data.service'; 
import ChartDataLabels from 'chartjs-plugin-datalabels'; 
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  
  // 1. المتغيرات والبيانات
  cards: any[] = [];
  isDarkMode: boolean = false; 
  public selectedChartType: ChartType = 'line'; 
  public chartPlugins = [ChartDataLabels]; 

  // متغيرات تحديث الكروت
  newProjects: number = 0;
  newHours: string = '';

  // متغيرات إضافة مهمة جديدة للجدول
  newTaskName: string = '';
  newTaskDuration: string = '';
  newTaskStatus: string = 'مكتمل';

  // الجدول يبدأ فاضي تماماً كما طلبتِ
  activities: any[] = [];

  // 2. إعدادات الرسم البياني
  public lineChartData: ChartConfiguration['data'] = {
    labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0, 0], // يبدأ من الصفر
        label: 'معدل الإنجاز الأسبوعي',
        backgroundColor: 'rgba(255, 105, 180, 0.2)',
        borderColor: '#ff69b4',
        pointBackgroundColor: '#ff69b4',
        fill: true,
        tension: 0.4 
      }
    ]
  };

  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 14, weight: 'bold' } }
      },
      y: {
        grid: { color: 'rgba(128, 128, 128, 0.1)' },
        ticks: { font: { size: 12 } }
      }
    },
    plugins: {
      legend: { display: true },
      datalabels: { 
        anchor: 'end', align: 'top',
        formatter: (value: any) => value,
        font: { weight: 'bold', size: 13 },
        color: '#ff69b4' 
      }
    }
  };

  constructor(private dataService: DataService) { }

  ngOnInit(): void {
    // جلب بيانات الكروت من الـ Service عند بدء التشغيل
    this.cards = this.dataService.getStats();
  }

  // 3. تبديل الوضع (النهاري / الليلي)
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    const theme = this.isDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    
    // تحديث ألوان نصوص الشارت لتناسب الوضع المختار
    const textColor = this.isDarkMode ? '#e9ecef' : '#2d3436';
    const options = this.lineChartOptions as any;

    if (options.scales?.x?.ticks) options.scales.x.ticks.color = textColor;
    if (options.scales?.y?.ticks) options.scales.y.ticks.color = textColor;
    if (options.plugins?.legend?.labels) options.plugins.legend.labels.color = textColor;

    this.lineChartData = { ...this.lineChartData };
  }

  // 4. دالة تحديث أرقام الكروت والشارت
  updateStats() {
    if (this.newProjects > 0 || (this.newHours && this.newHours.trim() !== '')) {
      if (this.newProjects > 0) {
        // تحديث الرقم في كارت "إجمالي المشاريع"
        this.cards[0].value = (parseInt(this.cards[0].value) + this.newProjects).toString();
        
        // تحديث بيانات الرسم البياني
        const currentData = [...this.lineChartData.datasets[0].data];
        currentData.push(this.newProjects);
        currentData.shift();
        this.lineChartData.datasets[0].data = currentData;
      }
      
      this.lineChartData = {...this.lineChartData}; 
      this.newProjects = 0;
      this.newHours = '';
    }
  }

  // 5. دالة إضافة مهمة جديدة للجدول (من كتابتك)
  addNewTask() {
    if (this.newTaskName && this.newTaskDuration) {
      const newEntry = {
        task: this.newTaskName,
        date: new Date().toLocaleDateString('ar-EG'),
        duration: this.newTaskDuration,
        status: this.newTaskStatus
      };

      // إضافة المهمة في أعلى الجدول
      this.activities.unshift(newEntry);

      // تفريغ الخانات بعد الإضافة
      this.newTaskName = '';
      this.newTaskDuration = '';
    } else {
      alert('من فضلك أدخلي اسم المهمة والمدة');
    }
  }

  // 6. دالة الحذف
  deleteActivity(index: number) {
    this.activities.splice(index, 1);
  }
}