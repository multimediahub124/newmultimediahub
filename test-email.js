import { Resend } from 'resend';

// Replace with your Resend API Key
const RESEND_API_KEY = 're_TNTtDvmU_4ptLEsMcYhpgs1dQ4Qv6NL8H'; 

const resend = new Resend(RESEND_API_KEY);

async function testEmail() {
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'your-email@example.com', // Replace with your email to test
      subject: 'MultimediaHub - SMTP Test',
      html: '<p>If you are reading this, your Resend API key is working! Now you can put this key in Supabase SMTP settings.</p>'
    });

    if (error) {
      return console.error({ error });
    }

    console.log({ data });
    console.log('Test email sent successfully!');
  } catch (err) {
    console.error('System Error:', err);
  }
}

testEmail();
