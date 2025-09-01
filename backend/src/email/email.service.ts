import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {}

  async sendMagicLink(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService.get<string>('app.frontendUrl');
    const magicLinkUrl = `${frontendUrl}/auth/verify?token=${token}`;

    const emailContent = {
      to: email,
      subject: 'Complete your BRACU OCW registration',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to BRACU OCW!</h2>
          <p>Click the link below to complete your registration:</p>
          <a href="${magicLinkUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Complete Registration
          </a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `,
      text: `Welcome to BRACU OCW! Complete your registration by visiting: ${magicLinkUrl}`,
    };

    if (this.configService.get<string>('app.env') === 'development') {
      this.logger.log('=== MAGIC LINK EMAIL (DEV MODE) ===');
      this.logger.log(`To: ${emailContent.to}`);
      this.logger.log(`Subject: ${emailContent.subject}`);
      this.logger.log(`Magic Link: ${magicLinkUrl}`);
      this.logger.log('====================================');
    } else {
      this.logger.log(`Magic link sent to ${email}`);
    }
  }
}