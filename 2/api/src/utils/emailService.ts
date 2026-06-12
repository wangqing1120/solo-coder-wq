import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

export async function sendLeaveStatusEmail(
  toEmail: string,
  userName: string,
  leaveType: string,
  startDate: string,
  endDate: string,
  days: number,
  status: 'approved' | 'rejected',
  comment?: string
): Promise<void> {
  const statusText = status === 'approved' ? '已通过' : '已拒绝';
  const subject = `请假申请${statusText} - ${leaveType} (${startDate} 至 ${endDate})`;

  const leaveTypeMap: Record<string, string> = {
    annual: '年假',
    personal: '事假',
    sick: '病假',
  };

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333;">您好，${userName}</h2>
      <p>您的请假申请${statusText}：</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
        <p><strong>假期类型：</strong>${leaveTypeMap[leaveType] || leaveType}</p>
        <p><strong>开始日期：</strong>${startDate}</p>
        <p><strong>结束日期：</strong>${endDate}</p>
        <p><strong>请假天数：</strong>${days} 天</p>
        <p><strong>状态：</strong><span style="color: ${status === 'approved' ? 'green' : 'red'};">${statusText}</span></p>
        ${comment ? `<p><strong>审批意见：</strong>${comment}</p>` : ''}
      </div>
      <p>如有疑问，请联系您的直属经理或HR。</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿直接回复。</p>
    </div>
  `;

  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[Email Mock] 发送邮件到 ${toEmail}: ${subject}`);
      console.log(`[Email Mock] 内容: 请假${statusText} - ${days}天`);
      return;
    }

    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@company.com',
      to: toEmail,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error('发送邮件失败:', error);
  }
}
