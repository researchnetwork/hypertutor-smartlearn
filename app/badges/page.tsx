'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Trophy, Star, Award, Medal, Target, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/navbar';
import { supabase, getProfile, getUserBadges, type Profile, type Badge as BadgeType } from '@/lib/supabase';

export default function BadgesPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<BadgeType[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          router.push('/auth/login');
          return;
        }

        setUser(user);

        // Load profile
        const { data: profileData } = await getProfile(user.id);
        if (profileData) {
          setProfile(profileData);
        }

        // Load badges
        const { data: badgeData } = await getUserBadges(user.id);
        if (badgeData) {
          setBadges(badgeData);
        }

      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, [router]);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'star':
        return Star;
      case 'trophy':
        return Trophy;
      case 'award':
        return Award;
      case 'medal':
        return Medal;
      case 'target':
        return Target;
      default:
        return Trophy;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Sample available badges (in a real app, these would come from the database)
  const availableBadges = [
    {
      title: 'Solar Explorer',
      description: 'Complete the Solar System lesson',
      icon: 'star',
      color: '#3B82F6',
      earned: badges.some(b => b.title.includes('Solar') || b.title.includes('Physics')),
    },
    {
      title: 'Anatomy Starter',
      description: 'Complete the Human Heart lesson',
      icon: 'trophy',
      color: '#10B981',
      earned: badges.some(b => b.title.includes('Heart') || b.title.includes('Biology')),
    },
    {
      title: 'History Seeker',
      description: 'Complete the Pyramids of Giza lesson',
      icon: 'medal',
      color: '#F59E0B',
      earned: badges.some(b => b.title.includes('Pyramid') || b.title.includes('History')),
    },
    {
      title: 'Perfect Score',
      description: 'Achieve 100% on any quiz',
      icon: 'star',
      color: '#FFD700',
      earned: badges.some(b => b.title.includes('Perfect')),
    },
    {
      title: 'High Achiever',
      description: 'Score 80% or higher on a quiz',
      icon: 'target',
      color: '#8B5CF6',
      earned: badges.some(b => b.title.includes('High Achiever')),
    },
    {
      title: 'Learning Streak',
      description: 'Complete lessons for 7 days in a row',
      icon: 'award',
      color: '#EF4444',
      earned: profile ? profile.streak_count >= 7 : false,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="grid md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-slate-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar user={user} profile={profile} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Your Badge Collection 🏆
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Earn badges by completing lessons, acing quizzes, and maintaining learning streaks.
            Show off your achievements!
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-4 gap-6 mb-12"
        >
          <Card className="text-center">
            <CardContent className="p-6">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
              <div className="text-3xl font-bold text-slate-800">{badges.length}</div>
              <div className="text-slate-600">Badges Earned</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <Target className="w-12 h-12 mx-auto mb-4 text-blue-500" />
              <div className="text-3xl font-bold text-slate-800">{availableBadges.length}</div>
              <div className="text-slate-600">Total Available</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <Medal className="w-12 h-12 mx-auto mb-4 text-purple-500" />
              <div className="text-3xl font-bold text-slate-800">
                {Math.round((badges.length / availableBadges.length) * 100)}%
              </div>
              <div className="text-slate-600">Completion Rate</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <Star className="w-12 h-12 mx-auto mb-4 text-orange-500" />
              <div className="text-3xl font-bold text-slate-800">{profile?.total_score || 0}</div>
              <div className="text-slate-600">Total Points</div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Earned Badges */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-6">
                Earned Badges ({badges.length})
              </h2>
              
              {badges.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {badges.map((badge, index) => {
                    const IconComponent = getIconComponent(badge.icon);
                    return (
                      <motion.div
                        key={badge.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="hover:shadow-lg transition-shadow border-2" style={{ borderColor: badge.color + '40' }}>
                          <CardContent className="p-6">
                            <div className="flex items-start space-x-4">
                              <div 
                                className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                                style={{ backgroundColor: badge.color }}
                              >
                                <IconComponent className="w-8 h-8 text-white" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-bold text-slate-800 mb-1">
                                  {badge.title}
                                </h3>
                                <p className="text-sm text-slate-600 mb-3">
                                  {badge.description}
                                </p>
                                <div className="flex items-center text-xs text-slate-500">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Earned on {formatDate(badge.earned_on)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Trophy className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">
                      No badges yet
                    </h3>
                    <p className="text-slate-600 mb-6">
                      Complete lessons and quizzes to earn your first badge!
                    </p>
                    <Link href="/explore">
                      <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                        Start Learning
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </div>

          {/* Available Badges */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-6">
                All Badges
              </h2>
              
              <div className="space-y-4">
                {availableBadges.map((badge, index) => {
                  const IconComponent = getIconComponent(badge.icon);
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      <Card className={`transition-all ${badge.earned ? 'border-2' : 'opacity-60'}`} 
                            style={{ borderColor: badge.earned ? badge.color + '40' : undefined }}>
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div 
                              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                badge.earned ? 'shadow-md' : 'bg-slate-200'
                              }`}
                              style={{ backgroundColor: badge.earned ? badge.color : undefined }}
                            >
                              <IconComponent 
                                className={`w-6 h-6 ${badge.earned ? 'text-white' : 'text-slate-400'}`} 
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className={`font-medium ${badge.earned ? 'text-slate-800' : 'text-slate-500'}`}>
                                  {badge.title}
                                </h4>
                                {badge.earned && (
                                  <Badge variant="secondary" className="text-xs">
                                    ✓
                                  </Badge>
                                )}
                              </div>
                              <p className={`text-sm ${badge.earned ? 'text-slate-600' : 'text-slate-400'}`}>
                                {badge.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              <Card className="mt-6">
                <CardContent className="p-6 text-center">
                  <h3 className="font-semibold text-slate-800 mb-2">
                    Keep Learning!
                  </h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Complete more lessons to unlock new badges and achievements
                  </p>
                  <Link href="/explore">
                    <Button variant="outline" className="w-full">
                      Explore Lessons
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}