import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AnalyticsService } from '../../analytics/analytics.service';
import { EmailService } from '../../email/email.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailySalesSummary() {
    this.logger.log('Running daily sales summary job...');
    
    try {
      const stats = await this.analyticsService.getDashboardStats();
      const adminEmail = this.configService.get('ADMIN_EMAIL');

      if (adminEmail) {
        const html = `
          <h1>Daily Sales Summary</h1>
          <p>Here is the summary for today:</p>
          <ul>
            <li><strong>Total Sales:</strong> ₹${stats.totalRevenue}</li>
            <li><strong>Total Orders:</strong> ${stats.totalOrders}</li>
            <li><strong>New Users:</strong> ${stats.totalUsers}</li>
          </ul>
          <p>Login to the dashboard for more details.</p>
        `;

        await this.emailService.sendEmail(adminEmail, 'Daily Sales Summary', html);
        this.logger.log('Daily sales summary sent to admin.');
      } else {
          this.logger.warn('ADMIN_EMAIL not configured. Skipping email.');
      }
    } catch (error) {
      this.logger.error(`Failed to execute daily sales summary: ${error.message}`);
    }
  }

  @Cron(CronExpression.EVERY_WEEK)
  async handleWeeklyCleanup() {
      this.logger.log('Running weekly cleanup...');
      // Placeholder for cleanup logic (e.g., removing old logs, abandoned carts)
  }
}
