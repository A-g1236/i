import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ytplznovovwlxqgresnl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0cGx6bm92b3Z3bHhxZ3Jlc25sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNDAxNzQsImV4cCI6MjA0MDkxNjE3NH0.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0cGx6bm92b3Z3bHhxZ3Jlc25sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNDAxNzQsImV4cCI6MjA0MDkxNjE3NH0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database helper functions
export const gameService = {
  // Get all games
  async getAllGames() {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching games:', error)
      return []
    }
    
    return data || []
  },

  // Add a new game (admin only)
  async addGame(gameData) {
    const { data, error } = await supabase
      .from('games')
      .insert([gameData])
      .select()
    
    if (error) {
      console.error('Error adding game:', error)
      throw error
    }
    
    return data[0]
  },

  // Update game (admin only)
  async updateGame(id, gameData) {
    const { data, error } = await supabase
      .from('games')
      .update(gameData)
      .eq('id', id)
      .select()
    
    if (error) {
      console.error('Error updating game:', error)
      throw error
    }
    
    return data[0]
  },

  // Delete game (admin only)
  async deleteGame(id) {
    const { error } = await supabase
      .from('games')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting game:', error)
      throw error
    }
    
    return true
  },

  // Upload game file to storage
  async uploadGameFile(file, fileName) {
    const { data, error } = await supabase.storage
      .from('game-files')
      .upload(fileName, file)
    
    if (error) {
      console.error('Error uploading game file:', error)
      throw error
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('game-files')
      .getPublicUrl(fileName)
    
    return urlData.publicUrl
  },

  // Upload thumbnail to storage
  async uploadThumbnail(file, fileName) {
    const { data, error } = await supabase.storage
      .from('game-thumbnails')
      .upload(fileName, file)
    
    if (error) {
      console.error('Error uploading thumbnail:', error)
      throw error
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('game-thumbnails')
      .getPublicUrl(fileName)
    
    return urlData.publicUrl
  }
}

// Progress tracking functions
export const progressService = {
  // Save game progress
  async saveProgress(gameId, progressData) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      // Save to localStorage for anonymous users
      localStorage.setItem(`game_progress_${gameId}`, JSON.stringify(progressData))
      return progressData
    }
    
    const { data, error } = await supabase
      .from('game_progress')
      .upsert({
        user_id: user.id,
        game_id: gameId,
        progress_data: progressData,
        last_played: new Date().toISOString()
      })
      .select()
    
    if (error) {
      console.error('Error saving progress:', error)
      // Fallback to localStorage
      localStorage.setItem(`game_progress_${gameId}`, JSON.stringify(progressData))
      return progressData
    }
    
    return data[0]
  },

  // Load game progress
  async loadProgress(gameId) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      // Load from localStorage for anonymous users
      const saved = localStorage.getItem(`game_progress_${gameId}`)
      return saved ? JSON.parse(saved) : null
    }
    
    const { data, error } = await supabase
      .from('game_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('game_id', gameId)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error loading progress:', error)
      // Fallback to localStorage
      const saved = localStorage.getItem(`game_progress_${gameId}`)
      return saved ? JSON.parse(saved) : null
    }
    
    return data?.progress_data || null
  }
}

// Authentication functions
export const authService = {
  // Sign up with email and password
  async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })
    
    if (error) {
      console.error('Error signing up:', error)
      throw error
    }
    
    return data
  },

  // Sign in with email and password
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) {
      console.error('Error signing in:', error)
      throw error
    }
    
    return data
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      console.error('Error signing out:', error)
      throw error
    }
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },

  // Listen to auth changes
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback)
  }
}

// Admin service
export const adminService = {
  // Check if current user is admin
  async isAdmin() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return false

    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error checking admin status:', error)
      return false
    }
    
    return data?.role === 'admin'
  },

  // Get user role
  async getUserRole() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return 'anonymous'

    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error getting user role:', error)
      return 'user'
    }
    
    return data?.role || 'user'
  },

  // Set user role (admin only)
  async setUserRole(userId, role) {
    const { data, error } = await supabase
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: role
      })
      .select()
    
    if (error) {
      console.error('Error setting user role:', error)
      throw error
    }
    
    return data[0]
  },

  // Get all users with roles (admin only)
  async getAllUsers() {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('user_created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching users:', error)
      return []
    }
    
    return data || []
  },

  // Get admin logs (admin only)
  async getAdminLogs(limit = 50) {
    const { data, error } = await supabase
      .from('admin_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) {
      console.error('Error fetching admin logs:', error)
      return []
    }
    
    return data || []
  }
}

