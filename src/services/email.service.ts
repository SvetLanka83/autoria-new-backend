import nodemailer, { type Transporter } from 'nodemailer';

class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  public async sendMissingBrandEmail(
    name: string,
    comment: string | undefined,
    userId: string,
  ): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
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
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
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
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.MANAGER_EMAIL,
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
