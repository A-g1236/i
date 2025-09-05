# 🎮 GameHub - Ultimate Gaming Platform

A modern, full-featured gaming platform built with React and Supabase that allows users to discover, play, and manage browser-based games with cloud progress saving.

![GameHub Platform](https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop)

## ✨ Features

### 🎯 Core Features
- **Beautiful Modern UI** - Gradient backgrounds, smooth animations, and professional design
- **Real-time Search** - Instant game filtering as you type
- **Category System** - Organized browsing by game genres
- **Game Player** - Full-screen support with integrated controls
- **Progress Saving** - Cloud-based game state persistence
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile

### 🔐 Admin Features
- **Admin-Only Game Management** - Only administrators can add/delete games
- **Secure Authentication** - User registration and login system
- **Role-Based Access** - Admin roles with special privileges
- **Game Upload System** - Easy drag-and-drop game addition
- **Audit Logging** - Track all admin actions

### 🎮 Game Features
- **Multiple Formats** - Support for HTML games and ZIP archives
- **Thumbnail Support** - Beautiful game previews
- **Rating System** - User ratings and play counts
- **Progress Tracking** - Automatic save/load functionality
- **Cross-Device Sync** - Access your progress anywhere

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- Supabase account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/gamehub.git
cd gamehub
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Run the SQL setup script (see [Database Setup](#database-setup))
   - Create storage buckets: `game-files` and `game-thumbnails`

4. **Configure environment**
```bash
# Create .env.local file
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. **Start development server**
```bash
pnpm run dev
```

6. **Build for production**
```bash
pnpm run build
```

## 🗄️ Database Setup

Run this SQL script in your Supabase SQL Editor:

```sql
-- Create games table
CREATE TABLE games (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  thumbnail_url TEXT,
  game_file_url TEXT,
  rating DECIMAL(2,1) DEFAULT 0,
  plays INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create game_progress table
CREATE TABLE game_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  game_id UUID REFERENCES games(id),
  progress_data JSONB,
  last_played TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, game_id)
);

-- Create user_roles table for admin management
CREATE TABLE user_roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Create policies for games (admin-only management)
CREATE POLICY "Games are viewable by everyone" ON games
  FOR SELECT USING (true);

CREATE POLICY "Only admins can manage games" ON games
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for game_progress
CREATE POLICY "Users can manage own progress" ON game_progress
  FOR ALL USING (auth.uid() = user_id);

-- Create policies for user_roles
CREATE POLICY "Users can view their own role" ON user_roles
  FOR SELECT USING (auth.uid() = user_id);

-- Create admin function
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Create Your First Admin User

After creating your account, run this SQL to make yourself an admin:

```sql
INSERT INTO user_roles (user_id, role) 
SELECT id, 'admin' FROM auth.users WHERE email = 'your-email@example.com';
```

## 🎮 Adding Games

### For Admins

1. **Sign in** to your admin account
2. **Click "Add Game"** in the header
3. **Fill in game details**:
   - Title and description
   - Category selection
   - Upload game file (HTML or ZIP)
   - Upload thumbnail image (optional)
4. **Click "Upload Game"** to publish

### Game Development

Games can integrate with GameHub's progress saving system:

```javascript
// In your game HTML file
window.GameHubAPI = {
  saveProgress: function(data) {
    window.parent.postMessage({
      type: 'SAVE_PROGRESS',
      data: data
    }, '*');
  },
  
  loadProgress: function() {
    window.parent.postMessage({
      type: 'LOAD_PROGRESS'
    }, '*');
  }
};

// Example usage
GameHubAPI.saveProgress({
  level: 5,
  score: 1000,
  playerName: 'Hero',
  inventory: ['sword', 'potion']
});
```

## 🏗️ Architecture

### Frontend Stack
- **React 18** - Modern UI framework
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **shadcn/ui** - Beautiful UI components
- **Lucide React** - Icon library

### Backend Stack
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Database
- **Row Level Security** - Data protection
- **Supabase Storage** - File storage
- **Supabase Auth** - User authentication

### Deployment
- **GitHub Pages** - Frontend hosting
- **Supabase** - Backend services
- **Vite** - Build tool and dev server

## 🔧 Configuration

### Environment Variables

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: Custom branding
VITE_APP_NAME=GameHub
VITE_APP_DESCRIPTION=Ultimate Gaming Platform
```

### Customization

#### Colors and Styling
Edit the CSS variables in `src/index.css`:

```css
:root {
  --primary: 262.1 83.3% 57.8%;
  --secondary: 210 40% 98%;
  --accent: 210 40% 96%;
  /* ... */
}
```

#### Game Categories
Update the categories array in `src/App.jsx`:

```javascript
const categories = ["All", "Action", "Puzzle", "Adventure", "Racing", "Strategy", "RPG", "Arcade", "Sports", "Simulation"]
```

## 📱 Mobile Support

GameHub is fully responsive and includes:
- Touch-optimized controls
- Mobile-friendly navigation
- Responsive game player
- Optimized performance on mobile devices

## 🔒 Security Features

- **Row Level Security** - Database-level access control
- **Admin-only operations** - Secure game management
- **Input validation** - Prevent malicious uploads
- **CORS protection** - Secure API access
- **Authentication required** - Protected user data

## 🚀 Deployment

### GitHub Pages

1. **Build the project**
```bash
pnpm run build
```

2. **Deploy to GitHub Pages**
```bash
# Push to your repository
git add .
git commit -m "Deploy GameHub"
git push origin main

# Enable GitHub Pages in repository settings
# Point to the dist/ folder or use GitHub Actions
```

### Custom Domain

1. Add a `CNAME` file to the `public/` directory
2. Configure your domain's DNS settings
3. Enable HTTPS in GitHub Pages settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) - Backend infrastructure
- [Tailwind CSS](https://tailwindcss.com) - Styling framework
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [shadcn/ui](https://ui.shadcn.com) - UI components
- [Lucide](https://lucide.dev) - Icon library

## 📞 Support

- 📧 Email: support@gamehub.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/gamehub/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/gamehub/discussions)

---

**Built with ❤️ by the GameHub Team**

