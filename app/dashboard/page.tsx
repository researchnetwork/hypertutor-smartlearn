'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { BookOpen, Trophy, Flame, Target, Play } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Navbar from '@/components/navbar';
import { supabase, getProfile, getUserProgress, getUserBadges, type Profile, type UserProgress, type Badge } from '@/lib/supabase';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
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

        // Load progress
        const { data: progressData } = await getUserProgress(user.id);
        if (progressData) {
          setProgress(progressData);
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

  const completedLessons = progress.filter(p => p.status === 'completed').length;
  const totalLessons = progress.length || 3; // Default to 3 for demo
  const completionPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-pulse space-y-4 w-full max-w-md">
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              <div className="h-4 bg-slate-200 rounded w-2/3"></div>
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
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
            Welcome back, {profile?.name || 'Student'}! 👋
          </h1>
          <p className="text-lg text-slate-600">
            Ready to continue your learning journey?
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100">Lessons Completed</p>
                    <p className="text-3xl font-bold">{completedLessons}</p>
                  </div>
                  <BookOpen className="w-8 h-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100">Badges Earned</p>
                    <p className="text-3xl font-bold">{badges.length}</p>
                  </div>
                  <Trophy className="w-8 h-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100">Streak Days</p>
                    <p className="text-3xl font-bold">{profile?.streak_count || 0}</p>
                  </div>
                  <Flame className="w-8 h-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gradient-to-r from-teal-500 to-teal-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-teal-100">Total Score</p>
                    <p className="text-3xl font-bold">{profile?.total_score || 0}</p>
                  </div>
                  <Target className="w-8 h-8 text-teal-200" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Progress Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Learning Progress
                </CardTitle>
                <CardDescription>
                  Track your journey across different subjects
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">Overall Progress</span>
                    <span className="text-sm text-slate-600">{Math.round(completionPercentage)}%</span>
                  </div>
                  <Progress value={completionPercentage} className="h-2" />
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-slate-800">Recent Activity</h4>
                  {progress.length > 0 ? (
                    progress.slice(0, 3).map((item, index) => (
                      <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <h5 className="font-medium text-slate-800">{item.lesson?.title}</h5>
                          <p className="text-sm text-slate-600">{item.lesson?.subject?.name}</p>
                        </div>
                        <div className="text-right">
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'completed' 
                              ? 'bg-green-100 text-green-800' 
                              : item.status === 'in_progress'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {item.status.replace('_', ' ')}
                          </div>
                          {item.score > 0 && (
                            <p className="text-sm text-slate-600 mt-1">{item.score}% score</p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center p-8 bg-slate-50 rounded-lg">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                      <p className="text-slate-600 mb-4">No lessons started yet</p>
                      <Link href="/explore">
                        <Button>Start Learning</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions & Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-6"
          >
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/explore" className="block">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    <Play className="w-4 h-4 mr-2" />
                    Explore Lessons
                  </Button>
                </Link>
                <Link href="/badges" className="block">
                  <Button variant="outline" className="w-full">
                    <Trophy className="w-4 h-4 mr-2" />
                    View All Badges
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Recent Badges */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Badges</CardTitle>
                <CardDescription>Your latest achievements</CardDescription>
              </CardHeader>
              <CardContent>
                {badges.length > 0 ? (
                  <div className="space-y-3">
                    {badges.slice(0, 3).map((badge, index) => (
                      <div key={badge.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center`} style={{ backgroundColor: badge.color }}>
                          <Trophy className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h5 className="font-medium text-slate-800">{badge.title}</h5>
                          <p className="text-sm text-slate-600">{badge.description}</p>
                        </div>
                      </div>
                    ))}
                    {badges.length > 3 && (
                      <Link href="/badges">
                        <Button variant="ghost" className="w-full">
                          View all {badges.length} badges
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-6">
                    <Trophy className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                    <p className="text-slate-600">No badges yet. Complete lessons to earn your first badge!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}