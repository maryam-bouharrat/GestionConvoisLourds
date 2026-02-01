import nodemailer from 'nodemailer';
import Mailgen from 'mailgen';
import ENV from '../config'; // Assurez-vous que le chemin est correct et que config exporte les variables correctement
import { Request, Response } from 'express';

interface EnvConfig {
  GMAIL_USER: string;
  GMAIL_PASS: string;
}

const nodeConfig = {
  service: 'gmail',
  auth: {
    user: ENV.GMAIL_USER as string, // votre adresse Gmail
    pass: ENV.GMAIL_PASS as string, // votre mot de passe Gmail ou mot de passe d'application
  }
};

const transporter = nodemailer.createTransport(nodeConfig);

const MailGenerator = new Mailgen({
  theme: "default",
  product : {
    name: "Mailgen",
    link: 'https://mailgen.js/'
  }
});

/** POST: http://localhost:8080/api/registerMail 
 * @param: {
  "username" : "example123",
  "userEmail" : "admin123",
  "text" : "",
  "subject" : "",
}
*/
export const registerMail = async (req: Request, res: Response) => {
  const { username, userEmail, text, subject } = req.body;

  // corps de l'email
  const email = {
    body: {
      name: username,
      intro: text || 'Welcome to our service! We\'re very excited to have you on board.',
      outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
    }
  };

  const emailBody = MailGenerator.generate(email);

  const message = {
    from: ENV.GMAIL_USER,
    to: userEmail,
    subject: subject || "Signup Successful",
    html: emailBody
  };

  // envoyer le mail
  transporter.sendMail(message)
    .then(() => {
      return res.status(200).send({ msg: "You should receive an email from us." });
    })
    .catch(error => res.status(500).send({ error: error.message }));
}
export const sendRejectionEmail = async (to: string, subject: string, demandeId: number, motif: string, firstName: string) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: ENV.GMAIL_USER,
      pass: ENV.GMAIL_PASS,
    },
  });

  // Improved HTML structure for professional formatting
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9; color: #333;">
      <h2 style="color: #5f9ea0;">Demande Rejetée</h2>
      <p>Bonjour <strong>${firstName}</strong>,</p>
      <p>Nous vous informons que votre demande numéro <strong>${demandeId}</strong> a été rejetée.</p>
      <p><strong>Motif du rejet :</strong> ${motif || 'Non spécifié'}.</p>
      <p>Cordialement,</p>
      <p style="color: #5f9ea0;">L'équipe de gestion des demandes</p>
      <hr />
      <p style="font-size: 12px; color: #666;">Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
    </div>
  `;

  const mailOptions = {
    from: ENV.GMAIL_USER,
    to,
    subject,
    html: htmlContent,  // Use HTML for better formatting
  };

  // Send email
  await transporter.sendMail(mailOptions);
};
export const sendAccountAcceptanceEmail = async (to: string, username: string) => {
  const email = {
    body: {
      name: username,
      intro: 'Nous sommes heureux de vous informer que votre compte a été accepté.',
      action: {
        instructions: 'Vous pouvez maintenant vous connecter avec votre nom d’utilisateur et votre mot de passe en cliquant sur le lien ci-dessous:',
        button: {
          color: '#22BC66', // Green color for the button
          text: 'Se connecter',
          link: 'https://your-app-link.com/login', // Replace with the actual login link
        },
      },
      outro: 'Merci de faire partie de notre communauté. Si vous avez des questions, n’hésitez pas à répondre à cet e-mail.',
    },
  };

  const emailBody = MailGenerator.generate(email);

  const message = {
    from: ENV.GMAIL_USER,
    to,
    subject: 'Votre compte a été validé avec succès',
    html: emailBody,
  };

  // Send email
  try {
    await transporter.sendMail(message);
    console.log(`Account acceptance email sent to ${to}`);
  } catch (error) {
    console.error('Error sending account acceptance email:', error);
    throw new Error('Failed to send acceptance email');
  }
};
export async function sendAdminRejectionEmail(to: string, subject: string, demandeId: number, motif: string, firstName: string) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: ENV.GMAIL_USER,
      pass: ENV.GMAIL_PASS,
    },
  });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9; color: #333;">
      <h2 style="color: #ff4c4c;">Compte Rejeté</h2>
      <p>Bonjour <strong>${firstName}</strong>,</p> <!-- Changed 'username' to 'firstName' -->
      <p>Nous vous informons que votre demande d’inscription a été rejetée.</p>
      <p>Merci de votre compréhension.</p>
      <p style="color: #5f9ea0;">L'équipe de gestion</p>
    </div>
  `;

  const mailOptions = {
    from: ENV.GMAIL_USER,
    to,
    subject,
    html: htmlContent,
  };

  await transporter.sendMail(mailOptions);
};
