import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);

    constructor(private readonly configService: ConfigService) {}

    /**
     * Send tenant creation welcome email to admin
     */
    async sendTenantCreationEmail(
        adminEmail: string,
        adminName: string,
        tenantName: string,
        subDomain: string,
        loginUrl: string,
    ): Promise<void> {
        try {
            // In production, integrate with email service (SendGrid, AWS SES, etc.)
            // For now, we'll log it and you can integrate your preferred email service
            
            const emailContent = this.getTenantCreationEmailTemplate(
                adminName,
                tenantName,
                subDomain,
                loginUrl,
            );

            this.logger.log(`📧 Sending tenant creation email to: ${adminEmail}`);
            this.logger.debug(`Email content: ${JSON.stringify(emailContent, null, 2)}`);

            // TODO: Integrate with your email service provider
            // Example with nodemailer or SendGrid:
            // await this.sendEmail(adminEmail, emailContent.subject, emailContent.html);

            // For development, you can use console.log or a service like Mailtrap
            console.log('\n=== EMAIL NOTIFICATION ===');
            console.log(`To: ${adminEmail}`);
            console.log(`Subject: ${emailContent.subject}`);
            console.log(`Body:\n${emailContent.text}`);
            console.log('========================\n');
        } catch (error) {
            this.logger.error(`Failed to send tenant creation email: ${error.message}`, error.stack);
            // Don't throw - email failure shouldn't break tenant creation
        }
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(
        email: string,
        resetToken: string,
        resetUrl: string,
    ): Promise<void> {
        try {
            const emailContent = this.getPasswordResetEmailTemplate(resetToken, resetUrl);

            this.logger.log(`📧 Sending password reset email to: ${email}`);

            // TODO: Integrate with your email service provider
            console.log('\n=== PASSWORD RESET EMAIL ===');
            console.log(`To: ${email}`);
            console.log(`Subject: ${emailContent.subject}`);
            console.log(`Body:\n${emailContent.text}`);
            console.log('============================\n');
        } catch (error) {
            this.logger.error(`Failed to send password reset email: ${error.message}`, error.stack);
        }
    }

    private getTenantCreationEmailTemplate(
        adminName: string,
        tenantName: string,
        subDomain: string,
        loginUrl: string,
    ): { subject: string; text: string; html: string } {
        const subject = `Welcome to ${tenantName} - Your Tenant Account is Ready!`;
        const text = `
Hello ${adminName},

Your tenant account "${tenantName}" has been successfully created!

Tenant Details:
- Tenant Name: ${tenantName}
- Subdomain: ${subDomain}
- Login URL: ${loginUrl}

IMPORTANT: On your first login, you will be required to change your password for security purposes.

To get started:
1. Visit ${loginUrl}
2. Log in with your admin credentials
3. Change your password when prompted
4. Start managing your events!

If you have any questions, please contact support.

Best regards,
Event Core Team
        `.trim();

        const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to ${tenantName}!</h1>
        </div>
        <div class="content">
            <p>Hello ${adminName},</p>
            <p>Your tenant account <strong>"${tenantName}"</strong> has been successfully created!</p>
            
            <h3>Tenant Details:</h3>
            <ul>
                <li><strong>Tenant Name:</strong> ${tenantName}</li>
                <li><strong>Subdomain:</strong> ${subDomain}</li>
                <li><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></li>
            </ul>
            
            <p><strong>IMPORTANT:</strong> On your first login, you will be required to change your password for security purposes.</p>
            
            <a href="${loginUrl}" class="button">Get Started</a>
            
            <p>If you have any questions, please contact support.</p>
        </div>
        <div class="footer">
            <p>Best regards,<br>Event Core Team</p>
        </div>
    </div>
</body>
</html>
        `.trim();

        return { subject, text, html };
    }

    private getPasswordResetEmailTemplate(
        resetToken: string,
        resetUrl: string,
    ): { subject: string; text: string; html: string } {
        const subject = 'Password Reset Request';
        const text = `
You have requested to reset your password.

Reset Token: ${resetToken}
Reset URL: ${resetUrl}

Click the link above or use the token to reset your password.

If you did not request this, please ignore this email.

This token will expire in 1 hour.
        `.trim();

        const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <p>You have requested to reset your password.</p>
        <a href="${resetUrl}" class="button">Reset Password</a>
        <p>Or use this token: <code>${resetToken}</code></p>
        <p><small>This token will expire in 1 hour.</small></p>
    </div>
</body>
</html>
        `.trim();

        return { subject, text, html };
    }
}

