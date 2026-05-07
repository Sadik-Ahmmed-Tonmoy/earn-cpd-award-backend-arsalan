import { contactAdminEmail } from '../../../emails/contactAdminEmail';
import sentEmailUtility from '../../utils/sentEmailUtility';
import { IContactUs } from './contact.interface';

const createContactUs = async (emailToSend: string, data: IContactUs) => {
  const html = contactAdminEmail(data);
  // await emailSender("New Contact Us Message", config.emailSender.email!, html);
  // await sendEmailWithBrevo(emailToSend, 'New Contact Us Message', html);
  await sentEmailUtility({
    to: emailToSend,
    subject: 'New Contact Us Message',
    html: html,
  });
};

export const ContactUsService = {
  createContactUs,
};
