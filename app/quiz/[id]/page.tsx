'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, Check, X, Trophy, Brain } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Navbar from '@/components/navbar';
import { 
  supabase, 
  getLesson, 
  getQuizzes, 
  getProfile, 
  updateProgress, 
  awardBadge,
  updateProfile,
  type Lesson, 
  type Quiz, 
  type Profile 
} from '@/lib/supabase';

interface QuizPageProps {
  params: {
    id: string;
  };
}

export default function QuizPage({ params }: QuizPageProps) {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        // Check if user is logged in
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
          const { data: profileData } = await getProfile(user.id);
          if (profileData) setProfile(profileData);
        }

        // Load lesson
        const { data: lessonData } = await getLesson(params.id);
        if (lessonData) {
          setLesson(lessonData);
        }

        // Load quizzes
        const { data: quizzesData } = await getQuizzes(params.id);
        if (quizzesData) {
          setQuizzes(quizzesData);
        }

      } catch (error) {
        console.error('Error loading quiz data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [params.id]);

  const currentQuestion = quizzes[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / quizzes.length) * 100;

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);
    setShowResult(true);

    setTimeout(() => {
      setShowResult(false);
      setSelectedAnswer(null);

      if (currentQuestionIndex < quizzes.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        completeQuiz(newAnswers);
      }
    }, 1500);
  };

  const completeQuiz = async (finalAnswers: number[]) => {
    const correctAnswers = finalAnswers.filter((answer, index) => answer === quizzes[index].correct_answer).length;
    const score = Math.round((correctAnswers / quizzes.length) * 100);

    if (user) {
      // Update progress
      await updateProgress(user.id, params.id, 'completed', score);

      // Award badges for perfect or high scores
      if (score === 100) {
        const badgeTitle = `Perfect Score - ${lesson?.title}`;
        await awardBadge(user.id, badgeTitle, 'Achieved 100% on quiz', 'star', '#FFD700', lesson?.id);
      } else if (score >= 80) {
        const badgeTitle = `High Achiever - ${lesson?.subject?.name}`;
        await awardBadge(user.id, badgeTitle, 'Scored 80% or higher', 'trophy', '#10B981', lesson?.id);
      }

      // Update profile with new total score
      if (profile) {
        await updateProfile(user.id, {
          total_score: profile.total_score + score,
          streak_count: profile.streak_count + 1,
        });
      }
    }

    setQuizCompleted(true);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score === 100) return 'Perfect! Outstanding work! 🎉';
    if (score >= 90) return 'Excellent! You really understand this topic! 🌟';
    if (score >= 80) return 'Great job! You have a solid grasp of the material! 👏';
    if (score >= 70) return 'Good work! Keep learning and improving! 💪';
    return 'Keep studying! Practice makes perfect! 📚';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="h-64 bg-slate-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson || quizzes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-800 mb-4">Quiz Not Available</h1>
            <p className="text-slate-600 mb-6">No quiz questions are available for this lesson.</p>
            <Link href={`/lesson/${params.id}`}>
              <Button>Back to Lesson</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const correctAnswers = answers.filter((answer, index) => answer === quizzes[index]?.correct_answer).length;
  const finalScore = Math.round((correctAnswers / quizzes.length) * 100);

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar user={user} profile={profile} />
        
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <Card>
              <CardContent className="p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="mb-6"
                >
                  <Trophy className="w-20 h-20 mx-auto text-yellow-500" />
                </motion.div>

                <h1 className="text-3xl font-bold text-slate-800 mb-4">Quiz Complete!</h1>
                <h2 className="text-xl text-slate-600 mb-6">{lesson.title}</h2>

                <div className="mb-8">
                  <div className={`text-6xl font-bold mb-2 ${getScoreColor(finalScore)}`}>
                    {finalScore}%
                  </div>
                  <p className="text-lg text-slate-600 mb-4">
                    {correctAnswers} out of {quizzes.length} correct
                  </p>
                  <p className="text-lg font-medium text-slate-800">
                    {getScoreMessage(finalScore)}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Link href={`/lesson/${params.id}`}>
                      <Button variant="outline" className="w-full">
                        Review Lesson
                      </Button>
                    </Link>
                    <Link href="/explore">
                      <Button className="w-full">
                        Next Lesson
                      </Button>
                    </Link>
                  </div>
                  
                  <Link href="/dashboard">
                    <Button variant="ghost" className="w-full">
                      View Dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar user={user} profile={profile} />
      
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-6"
        >
          <Link href={`/lesson/${params.id}`} className="inline-flex items-center text-slate-600 hover:text-slate-800">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lesson
          </Link>
        </motion.div>

        {/* Quiz Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <Brain className="w-6 h-6 mr-2 text-blue-600" />
                    Quiz: {lesson.title}
                  </CardTitle>
                  <CardDescription>
                    Question {currentQuestionIndex + 1} of {quizzes.length}
                  </CardDescription>
                </div>
                <div className="flex items-center text-slate-600">
                  <Clock className="w-4 h-4 mr-1" />
                  <span className="text-sm">No time limit</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Progress</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-xl">
                  {currentQuestion.question}
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <button
                        onClick={() => handleAnswerSelect(index)}
                        disabled={showResult}
                        className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                          selectedAnswer === index
                            ? showResult
                              ? index === currentQuestion.correct_answer
                                ? 'border-green-500 bg-green-50 text-green-800'
                                : 'border-red-500 bg-red-50 text-red-800'
                              : 'border-blue-500 bg-blue-50'
                            : showResult && index === currentQuestion.correct_answer
                            ? 'border-green-500 bg-green-50 text-green-800'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{option}</span>
                          {showResult && (
                            <div className="flex items-center">
                              {index === currentQuestion.correct_answer ? (
                                <Check className="w-5 h-5 text-green-600" />
                              ) : selectedAnswer === index ? (
                                <X className="w-5 h-5 text-red-600" />
                              ) : null}
                            </div>
                          )}
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </div>

                {showResult && currentQuestion.explanation && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
                  >
                    <h4 className="font-medium text-blue-900 mb-2">Explanation:</h4>
                    <p className="text-blue-800">{currentQuestion.explanation}</p>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Next Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex justify-center">
                <Button
                  onClick={handleNextQuestion}
                  disabled={selectedAnswer === null || showResult}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
                >
                  {currentQuestionIndex < quizzes.length - 1 ? 'Next Question' : 'Complete Quiz'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}