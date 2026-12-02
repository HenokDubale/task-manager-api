import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const port = Number(this.config.get<string>('SMTP_PORT') ?? 587);
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    this.from =
      this.config.get<string>('MAIL_FROM') ??
      'Task Manager <no-reply@taskmanager.local>';

    this.transporter = createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
    });
  }

  async sendWelcomeEmail(to: string, name: string): Promise<boolean> {
    try {
      const safeName = stripLineBreaks(name) || 'there';
      await this.transporter.sendMail({
        from: this.from,
        to,
        subject: 'Welcome to Task Manager',
        text: this.buildText(safeName),
        html: this.buildHtml(safeName),
      });
      this.logger.log(`Welcome email sent to ${to}`);
      return true;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send welcome email to ${to}: ${reason}`);
      return false;
    }
  }

  private buildText(name: string): string {
    return [
      `Hi ${name},`,
      '',
      'Welcome to Task Manager! Your account has been created successfully.',
      'You can now sign in and start organizing your tasks.',
      '',
      'If you did not create this account, you can safely ignore this email.',
      '',
      'The Task Manager Team',
    ].join('\n');
  }

  private buildHtml(name: string): string {
    const safeName = escapeHtml(name);
    return `<!DOCTYPE html>
<html>
  <body style="font-family: Arial, sans-serif; color: #222; line-height: 1.5;">
    <h2>Welcome, ${safeName}!</h2>
    <p>Welcome to <strong>Task Manager</strong>! Your account has been created successfully.</p>
    <p>You can now sign in and start organizing your tasks.</p>
    <p style="color: #666; font-size: 13px;">
      If you did not create this account, you can safely ignore this email.
    </p>
    <p>The Task Manager Team</p>
  </body>
</html>`;
  }
}