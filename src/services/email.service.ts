import nodemailer from 'nodemailer';

import { config } from '../configs/config';

class EmailService {
  private async sendEmail(params: {
    to: string;
    subject: string;
    text: string;
  }): Promise<void> {
    // Use mock mode when real email sending is disabled.
    if (config.mockEmailEnabled) {
      console.log('[EMAIL MOCK]', {
        to: params.to,
        subject: params.subject,
        text: params.text,
      });

      return;
    }

    // Use mock mode when email credentials are missing.
    if (!config.emailUser || !config.emailPassword) {
      console.warn('Email credentials are not configured');

      console.log('[EMAIL MOCK]', {
        to: params.to,
        subject: params.subject,
        text: params.text,
      });

      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.emailUser,
        pass: config.emailPassword,
      },
    });

    await transporter.sendMail({
      from: config.emailUser,
      to: params.to,
      subject: params.subject,
      text: params.text,
    });
  }

  public async sendMissingBrandEmail(
    name: string,
    comment: string | undefined,
    userId: string,
  ): Promise<void> {
    await this.sendEmail({
      to: config.adminEmail,
      subject: 'AutoRia - Missing car brand',
      text: [
        `Requested brand: ${name}`,
        `Comment: ${comment || 'No comment'}`,
        `User ID: ${userId}`,
      ].join('\n'),
    });
  }

  public async sendMissingModelEmail(
    brandName: string,
    modelName: string,
    comment: string | undefined,
    userId: string,
  ): Promise<void> {
    await this.sendEmail({
      to: config.adminEmail,
      subject: 'AutoRia - Missing car model',
      text: [
        `Brand: ${brandName}`,
        `Requested model: ${modelName}`,
        `Comment: ${comment || 'No comment'}`,
        `User ID: ${userId}`,
      ].join('\n'),
    });
  }

  public async sendAdModerationEmail(
    adId: string,
    title: string,
    sellerId: string,
  ): Promise<void> {
    await this.sendEmail({
      to: config.managerEmail,
      subject: 'AutoRia - Ad requires moderation',
      text: [
        `Ad ID: ${adId}`,
        `Title: ${title}`,
        `Seller ID: ${sellerId}`,
        'Reason: Maximum profanity check attempts reached',
      ].join('\n'),
    });
  }
}

export const emailService = new EmailService();
