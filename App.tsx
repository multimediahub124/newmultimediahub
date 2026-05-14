import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Upload } from './pages/Upload';
import { MyMusic } from './pages/MyMusic';
import { Royalties } from './pages/Royalties';
import { Admin } from './pages/Admin';
import { Transactions } from './pages/Transactions';
import { Plans } from './pages/Plans';
import { Subscription } from './pages/Subscription';
import { ReleaseDetails } from './pages/ReleaseDetails';
import { Discover } from './pages/Discover';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Settings } from './pages/Settings';
import { ApprovalPending } from './pages/ApprovalPending';
import { User, UserRole, UserApprovalStatus, Release, ReleaseStatus } from './types';
import { supabase } from './utils/supabase';
import { TimeFilterProvider } from './contexts/TimeFilterContext';
import { Toaster } from 'react-hot-toast';

// Define route wrappers
const ProtectedRoute = ({ user, children }: React.PropsWithChildren<{ user: User | null }>) => {
  if (!user) return <Navigate to="/login" />;
  if (!user.isApproved && user.role !== UserRole.ADMIN) return <Navigate to="/pending-approval" />;
  return <>{children}</>;
};

const AdminRoute = ({ user, children }: React.PropsWithChildren<{ user: User | null }>) => {
  if (!user || user.role !== UserRole.ADMIN) return <Navigate to="/" />;
  return <>{children}</>;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const currentUserIdRef = React.useRef<string | null>(null);
  const isFetchingProfile = React.useRef<string | null>(null);
  const [releases, setReleases] = useState<Release[]>([]);

  // Helper: fetchUserProfile with timeout and retries
  const fetchUserProfile = async (userId: string, retries = 3): Promise<User | null> => {
    if (isFetchingProfile.current === userId) return null;
    isFetchingProfile.current = userId;
    
    const jitter = Math.floor(Math.random() * 500);
    await new Promise(r => setTimeout(r, 200 + jitter));

    const fetchWithTimeout = async () => {
      for (let i = 0; i < retries; i++) {
        try {
          console.log(`[Auth] Attempt ${i + 1} to load profile: ${userId}`);
          const { data: profile, error: pError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle(); 
  
          if (!pError && profile) {
            let planInfo = null;
            if (profile.plan_id) {
              const { data: pData } = await supabase.from('plans').select('*').eq('id', profile.plan_id).single();
              if (pData) planInfo = pData;
            }

            return {
              id: profile.id,
              name: profile.full_name || 'User',
              email: profile.email,
              role: profile.role as UserRole,
              avatarUrl: profile.avatar_url,
              balance: parseFloat(profile.balance || 0),
              isApproved: !!profile.is_approved,
              approvalStatus: profile.approval_status,
              planId: profile.plan_id,
              plan: planInfo ? {
                id: planInfo.id,
                name: planInfo.name,
                artistRevenueShare: planInfo.artist_revenue_share || 80,
              } as any : {
                id: 'plan_artist_free',
                name: 'Artist Free',
                artistRevenueShare: 80,
              } as any
            };
          }

          const { data: admin, error: aError } = await supabase
            .from('admins')
            .select('id, email, full_name, admin_profile')
            .eq('id', userId)
            .maybeSingle();

          if (!aError && admin) {
            return {
              id: admin.id,
              name: admin.full_name || 'Admin',
              email: admin.email,
              role: UserRole.ADMIN,
              adminProfile: admin.admin_profile,
              balance: 0,
              isApproved: true,
              approvalStatus: 'APPROVED' as any
            };
          }
          
          if (i < retries - 1) await new Promise(r => setTimeout(r, 1000));
        } catch (err: any) {
           console.error(`[Auth] Fetch error:`, err);
        }
      }
      return null;
    };

    try {
      const result = await Promise.race([
        fetchWithTimeout(),
        new Promise<null>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 12000))
      ]);
      return result;
    } catch (err) {
      console.warn(`[Auth] Profile fetch timed out or failed for ${userId}`);
      return null;
    } finally {
      isFetchingProfile.current = null;
    }
  };

  const clearSupabaseTokens = () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.includes('supabase'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    console.warn('[Auth] Cleared stale Supabase tokens from localStorage.');
  };

  // Auth Listener
  useEffect(() => {
    let isMounted = true;
    
    const failsafe = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 15000);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, sessionData) => {
      console.log(`[Auth] Event: ${event} | User: ${sessionData?.user?.id || 'None'}`);
      
      if (event === 'SIGNED_OUT') {
        currentUserIdRef.current = null;
        setUser(null);
        setReleases([]);
        setSession(null);
        setLoading(false);
        clearTimeout(failsafe);
      } else {
        setSession(sessionData);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      clearTimeout(failsafe);
    };
  }, []);

  // Profile Loader
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!session?.user) {
        setLoading(false);
        return;
      }

      // If we already have this user, don't reload
      if (currentUserIdRef.current === session.user.id && user) {
        setLoading(false);
        return;
      }

      try {
        currentUserIdRef.current = session.user.id;
        const userData = await fetchUserProfile(session.user.id);
        if (userData && isMounted) {
          setUser(userData);
        }
      } catch (err) {
        console.error("[Auth] Background profile load error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, [session]);

  const fetchUserReleases = async (userId: string) => {
    const { data, error } = await supabase
      .from('releases')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      const mapped = data.map((r: any) => ({ 
        ...r, 
        coverArtUrl: r.cover_url || r.coverArtUrl,
        artistName: r.artist_name,
        releaseDate: r.release_date,
        subGenre: r.sub_genre,
        cLine: r.c_line,
        pLine: r.p_line,
        writtenBy: r.written_by,
        composedBy: r.composed_by,
        producedBy: r.produced_by,
        mixedAndMasteredBy: r.mixed_and_mastered_by,
        copyrightYear: r.copyright_year,
        copyrightHolder: r.copyright_holder,
        signatureName: r.signature_name,
        deliveredMeta: !!r.delivered_meta,
        deliveredYoutube: !!r.delivered_youtube,
        deliveredStreaming: !!r.delivered_streaming,
        takedownReason: r.takedown_reason,
        tracks: r.tracks || [],
        platforms: r.platforms || [],
        status: r.status === 'PENDING' ? 'Pending Approval' : r.status,
        approved_at: r.approved_at,
        taken_down_at: r.taken_down_at,
        artist_details: r.artist_details
      }));
      setReleases(mapped as Release[]);
    }
  };

  useEffect(() => {
    if (user) {
      fetchUserReleases(user.id);
    }
  }, [user]);

  const handleLogin = async () => {};
  const handleLogout = async () => {
    await supabase.auth.signOut();
    currentUserIdRef.current = null;
    setUser(null);
    setReleases([]);
    setSession(null);
  };

  const handleSignup = () => {
    // Signup handling
  };

  const handleUpload = async () => {
    if (user) {
       const { data } = await supabase
        .from('releases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
       if (data) {
          const mapped = data.map((r: any) => ({ 
            ...r, 
            coverArtUrl: r.cover_url || r.coverArtUrl,
            deliveredMeta: !!r.delivered_meta,
            deliveredYoutube: !!r.delivered_youtube,
            deliveredStreaming: !!r.delivered_streaming,
            takedownReason: r.takedown_reason
          }));
          setReleases(mapped as Release[]);
       }
    }
    window.location.hash = '#/music';
  };

  const handleStatusUpdate = async (id: string, status: ReleaseStatus) => {
    const { error } = await supabase
      .from('releases')
      .update({ status })
      .eq('id', id);
    if (!error) {
      setReleases(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    }
  };

  const handleUpdateRelease = (updatedRelease: Release) => {
    setReleases(prev => prev.map(r => r.id === updatedRelease.id ? updatedRelease : r));
  };

  const handleDeleteRelease = (id: string) => {
    setReleases(prev => prev.filter(r => r.id !== id));
  };

  const handleUpdatePlan = async (planId: string) => {
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({ plan_id: planId })
        .eq('id', user.id);
      if (!error) {
        setUser({ ...user, planId });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        <div className="w-12 h-12 border-4 border-brandStart/30 border-t-brandStart rounded-full animate-spin mb-4" />
        <p className="text-slate-400 font-medium animate-pulse">Initializing MultimediaHub...</p>
      </div>
    );
  }

  return (
    <TimeFilterProvider>
      <Toaster position="top-right" />
      <Router>
        <Routes>
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />
          } />
          <Route path="/artist-login" element={<Navigate to="/login" replace />} />
          <Route path="/label-login" element={<Navigate to="/login" replace />} />
          <Route path="/multimediahubadmin" element={<Navigate to="/login" replace />} />
          <Route path="/signup" element={
            user ? <Navigate to="/" /> : <Signup onSignup={handleSignup} />
          } />
          
          <Route path="/pending-approval" element={
            !user ? <Navigate to="/login" /> : 
            (user.role === UserRole.ADMIN || user.isApproved) ? <Navigate to="/" /> : 
            <ApprovalPending onLogout={handleLogout} user={user} />
          } />
          
          <Route path="/*" element={
            <ProtectedRoute user={user}>
              <Layout user={user} onLogout={handleLogout}>
                <Routes>
                   <Route path="/" element={
                    user?.role === UserRole.ADMIN ? <Navigate to="/admin" /> : <Dashboard releases={releases} user={user} />
                  } />
                  <Route path="/discover" element={<Discover />} />
                  <Route path="/upload" element={<Upload onUpload={handleUpload} user={user} />} />
                  <Route path="/edit-release/:id" element={<Upload onUpload={handleUpload} user={user} />} />
                  <Route path="/music" element={<MyMusic releases={releases} />} />
                  <Route path="/royalties" element={<Royalties />} />
                  <Route path="/transactions" element={<Transactions />} />
                  <Route path="/subscription" element={<Subscription user={user} onUpdatePlan={handleUpdatePlan} />} />
                   <Route path="/music/:id" element={<ReleaseDetails releases={releases} user={user} onUpdateRelease={handleUpdateRelease} />} />
                  <Route path="/plans" element={<Plans />} />
                  <Route path="/settings" element={<Settings user={user} />} />
                  
                  <Route path="/admin" element={
                    <AdminRoute user={user}>
                      <Admin releases={releases} onUpdateStatus={handleStatusUpdate} onDeleteRelease={handleDeleteRelease} />
                    </AdminRoute>
                  } />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </TimeFilterProvider>
  );
};

export default App;
