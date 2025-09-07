import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database
export interface Profile {
  id: string
  name: string
  avatar_url?: string
  streak_count: number
  total_score: number
  subscription_status: string
  created_at: string
  updated_at: string
}

export interface Subject {
  id: string
  name: string
  description: string
  color: string
  icon: string
  created_at: string
}

export interface Lesson {
  id: string
  subject_id: string
  title: string
  description: string
  ai_explanation: string
  model_3d_url?: string
  video_url?: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration_minutes: number
  created_at: string
  subject?: Subject
}

export interface Quiz {
  id: string
  lesson_id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
  created_at: string
}

export interface UserProgress {
  id: string
  user_id: string
  lesson_id: string
  status: 'not_started' | 'in_progress' | 'completed'
  score: number
  completed_at?: string
  created_at: string
  updated_at: string
  lesson?: Lesson
}

export interface Badge {
  id: string
  user_id: string
  title: string
  description: string
  icon: string
  color: string
  earned_on: string
  lesson_id?: string
}

// Auth helpers
export const signUp = async (email: string, password: string, name: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
    },
  })
  
  if (data.user && !error) {
    // Create profile
    await supabase
      .from('profiles')
      .insert([
        {
          id: data.user.id,
          name,
        },
      ])
  }
  
  return { data, error }
}

export const signIn = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  })
}

export const signOut = async () => {
  return await supabase.auth.signOut()
}

// Database helpers
export const getSubjects = async () => {
  return await supabase
    .from('subjects')
    .select('*')
    .order('name')
}

export const getLessons = async (subjectId?: string) => {
  let query = supabase
    .from('lessons')
    .select(`
      *,
      subject:subjects(*)
    `)
    .order('created_at')

  if (subjectId) {
    query = query.eq('subject_id', subjectId)
  }

  return await query
}

export const getLesson = async (lessonId: string) => {
  return await supabase
    .from('lessons')
    .select(`
      *,
      subject:subjects(*)
    `)
    .eq('id', lessonId)
    .single()
}

export const getQuizzes = async (lessonId: string) => {
  return await supabase
    .from('quizzes')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('created_at')
}

export const getUserProgress = async (userId: string) => {
  return await supabase
    .from('user_progress')
    .select(`
      *,
      lesson:lessons(
        *,
        subject:subjects(*)
      )
    `)
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
}

export const updateProgress = async (
  userId: string,
  lessonId: string,
  status: string,
  score?: number
) => {
  const updateData: any = {
    user_id: userId,
    lesson_id: lessonId,
    status,
    updated_at: new Date().toISOString(),
  }

  if (score !== undefined) {
    updateData.score = score
  }

  if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
  }

  return await supabase
    .from('user_progress')
    .upsert(updateData, {
      onConflict: 'user_id,lesson_id'
    })
}

export const getUserBadges = async (userId: string) => {
  return await supabase
    .from('badges')
    .select('*')
    .eq('user_id', userId)
    .order('earned_on', { ascending: false })
}

export const awardBadge = async (
  userId: string,
  title: string,
  description: string,
  icon: string,
  color: string,
  lessonId?: string
) => {
  return await supabase
    .from('badges')
    .insert([
      {
        user_id: userId,
        title,
        description,
        icon,
        color,
        lesson_id: lessonId,
      },
    ])
}

export const getProfile = async (userId: string) => {
  return await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
}

export const updateProfile = async (userId: string, updates: Partial<Profile>) => {
  return await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
}