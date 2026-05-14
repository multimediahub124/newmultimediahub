import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupAdmin() {
  console.log("Starting Admin Setup...");
  const email = 'demo_admin@multimediahub.in';
  const password = 'admin123';

  // 1. Try to sign up to let Supabase hash the password correctly
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: 'Super Admin',
        role: 'ADMIN'
      }
    }
  });

  if (authError) {
    console.log("Signup Error:", authError.message);
    
    // If already registered, it's fine, we will just try to update profile
    if (!authError.message.includes('already registered')) {
        console.error("Critical Signup Failure:", authError);
    }
  } else {
    console.log("Signup successful!");
  }

  // 2. We need the User ID to manipulate the profile correctly
  // First login to get a valid session / token for this user so RLS lets us update their profile
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (loginError) {
    console.error("Login Failed! The password hash might be wrong, or auth failed:", loginError.message);
  } else {
      console.log("Login successful! User ID:", loginData.user.id);
      
      // Update the profile natively
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
            id: loginData.user.id,
            email: email,
            full_name: 'Super Admin',
            role: 'ADMIN',
            is_approved: true,
            approval_status: 'APPROVED',
            plan_id: 'admin_unlimited'
        });

      if (profileError) {
          console.error("Profile Upsert Error:", profileError.message);
      } else {
          console.log("Profile successfully updated. Account is 100% ready.");
      }
  }
}

setupAdmin().catch(console.error);
