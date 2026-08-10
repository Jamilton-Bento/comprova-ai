import nodemailer from 'nodemailer';

// O Ethereal cria uma conta de teste na hora pra gente
export const createTestAccountAndTransporter = async () => {
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false, // true para port 465, false para as outras
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  return { transporter, testAccount };
};
