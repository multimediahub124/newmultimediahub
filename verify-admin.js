import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Read .env manually
const envFile = fs.readFileSync('.env', 'utf-8');
const envRules = {};
envFile.split('\n').forEach(line => {
    const [key, ...value] = line.split('=');
    if (key && value.length > 0) {
        envRules[key.trim()] = value.join('=').trim();
    }
});

const supabaseUrl = envRules['VITE_SUPABASE_URL'];
const supabaseKey = envRules['VITE_SUPABASE_ANON_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupAdmin() {
  console.log("Starting a completely fresh Admin Setup natively...");
  const email = 'supreme_admin@multimediahub.in';
  const password = 'admin123';

  console.log("--- 1. Signing up user to ensure correct hash ---");
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: 'Supreme Admin',
        role: 'ADMIN'
      }
    }
  });

  if (authError) {
    if (!authError.message.includes('already registered')) {
        console.error("Critical Signup Failure:", authError.message);
    } else {
        console.log("User already signed up. This shouldn't happen for a new email.");
    }
  } else {
    console.log("Signup successful!");
  }

  console.log("--- 2. Attempting to Login to prove the hash works ---");
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (loginError) {
    console.error("Login Failed! Error:", loginError.message);
    
    if (loginError.message === 'Email not confirmed') {
       console.log("Email needs confirmation. Wait! We can bypass this by inserting into profile, then we will use a small SQL script to fix the confirmation.");
    }
  } else {
      console.log("Login successful! User ID:", loginData.user.id);
      
      console.log("--- 3. Updating Profile to ADMIN ---");
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
            id: loginData.user.id,
            email: email,
            full_name: 'Supreme Admin',
            role: 'ADMIN',
            is_approved: true,
            approval_status: 'APPROVED',
            plan_id: 'admin_unlimited'
        });

      if (profileError) {
          console.error("Profile Upsert Error:", profileError.message);
      } else {
          console.log("\n=============================================");
          console.log("SUCCESS! The Admin account is completely ready.");
          console.log("Email:", email);
          console.log("Password:", password);
          console.log("=============================================\n");
      }
      
      // Cleanup
      await supabase.auth.signOut();
  }
}

setupAdmin().catch(console.error);
