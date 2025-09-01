import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth';
import { User } from '../types/auth';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<User | null>(user);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFreshProfile = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        const freshProfile = await authService.getProfile();
        setProfileData(freshProfile);
      } catch (error) {
        console.error('Failed to fetch fresh profile data:', error);
        setProfileData(user);
      } finally {
        setLoading(false);
      }
    };

    fetchFreshProfile();
  }, [user]);

  return (
    <div className="min-h-screen bg-white font-mono">
      <div className="max-w-2xl mx-auto p-6">
        <div className="border-4 border-black p-8 mb-8 shadow-[8px_8px_0px_0px_black]">
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-0">Profile</h1>
        </div>
        
        <div className="border-2 border-black p-8 shadow-[4px_4px_0px_0px_black]">
          <div className="space-y-6">
            <div className="border-b-2 border-black pb-4">
              <div className="text-xs font-bold uppercase tracking-wider mb-2">Email</div>
              <div className="text-lg">{profileData?.email}</div>
            </div>
            
            <div className="border-b-2 border-black pb-4">
              <div className="text-xs font-bold uppercase tracking-wider mb-2">Role</div>
              <div className="inline-block border-2 border-black px-4 py-2 bg-black text-white text-sm font-bold uppercase tracking-wider">
                {profileData?.role}
              </div>
            </div>

            <div className="border-b-2 border-black pb-4">
              <div className="text-xs font-bold uppercase tracking-wider mb-2">Score</div>
              <div className="text-3xl font-bold">{profileData?.score || 0}</div>
              <div className="text-xs uppercase tracking-wider mt-1">Points from {profileData?.uploadCount || 0} uploads</div>
            </div>
            
            <div className="pb-4">
              <div className="text-xs font-bold uppercase tracking-wider mb-2">Member Since</div>
              <div className="text-lg">
                {profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;