import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Upload, FileText, Image, Gamepad2, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { gameService } from '@/lib/supabase.js'

const categories = ["Action", "Puzzle", "Adventure", "Racing", "Strategy", "RPG", "Arcade", "Sports", "Simulation"]

export function GameUpload({ onGameAdded }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null) // 'success', 'error', null
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    gameFile: null,
    thumbnail: null
  })

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleFileChange = (field, file) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
    }))
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      gameFile: null,
      thumbnail: null
    })
    setUploadStatus(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title || !formData.description || !formData.category || !formData.gameFile) {
      setUploadStatus('error')
      return
    }

    setIsUploading(true)
    setUploadStatus(null)

    try {
      // Generate unique file names
      const timestamp = Date.now()
      const gameFileName = `${timestamp}-${formData.gameFile.name}`
      const thumbnailFileName = formData.thumbnail ? `${timestamp}-${formData.thumbnail.name}` : null

      // Upload game file
      const gameFileUrl = await gameService.uploadGameFile(formData.gameFile, gameFileName)
      
      // Upload thumbnail if provided
      let thumbnailUrl = null
      if (formData.thumbnail) {
        thumbnailUrl = await gameService.uploadThumbnail(formData.thumbnail, thumbnailFileName)
      }

      // Create game record
      const gameData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        game_file_url: gameFileUrl,
        thumbnail_url: thumbnailUrl
      }

      const newGame = await gameService.addGame(gameData)
      
      setUploadStatus('success')
      
      // Call callback to refresh games list
      if (onGameAdded) {
        onGameAdded(newGame)
      }

      // Reset form after success
      setTimeout(() => {
        resetForm()
        setIsOpen(false)
      }, 2000)

    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus('error')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-white hover:bg-white/10"
          onClick={() => setIsOpen(true)}
        >
          <Upload className="w-4 h-4 mr-2" />
          Add Game
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-purple-900 border-purple-500/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Upload New Game
          </DialogTitle>
          <DialogDescription className="text-gray-300">
            Share your amazing game with the GameHub community
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Game Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium text-gray-200">
              Game Title
            </Label>
            <Input
              id="title"
              placeholder="Enter your game title..."
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:bg-white/20"
              disabled={isUploading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-gray-200">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe your game..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder-gray-400 focus:bg-white/20 min-h-[100px]"
              disabled={isUploading}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-sm font-medium text-gray-200">
              Category
            </Label>
            <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)} disabled={isUploading}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-purple-500/30">
                {categories.map((category) => (
                  <SelectItem key={category} value={category} className="text-white hover:bg-purple-500/20">
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Game File Upload */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-200">
                Game File (HTML/ZIP)
              </Label>
              <Card className="bg-white/5 border-white/20 border-dashed hover:bg-white/10 transition-colors">
                <CardContent className="p-4">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FileText className="w-8 h-8 text-purple-400" />
                    <div className="text-center">
                      <Label htmlFor="gameFile" className="cursor-pointer text-sm text-purple-300 hover:text-purple-200">
                        {formData.gameFile ? formData.gameFile.name : "Click to upload game file"}
                      </Label>
                      <Input
                        id="gameFile"
                        type="file"
                        accept=".html,.zip,.js"
                        onChange={(e) => handleFileChange('gameFile', e.target.files[0])}
                        className="hidden"
                        disabled={isUploading}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Thumbnail Upload */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-200">
                Thumbnail (Optional)
              </Label>
              <Card className="bg-white/5 border-white/20 border-dashed hover:bg-white/10 transition-colors">
                <CardContent className="p-4">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Image className="w-8 h-8 text-pink-400" />
                    <div className="text-center">
                      <Label htmlFor="thumbnail" className="cursor-pointer text-sm text-pink-300 hover:text-pink-200">
                        {formData.thumbnail ? formData.thumbnail.name : "Click to upload thumbnail"}
                      </Label>
                      <Input
                        id="thumbnail"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('thumbnail', e.target.files[0])}
                        className="hidden"
                        disabled={isUploading}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Status Messages */}
          <AnimatePresence>
            {uploadStatus && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex items-center space-x-2 p-3 rounded-lg ${
                  uploadStatus === 'success' 
                    ? 'bg-green-500/20 border border-green-500/30' 
                    : 'bg-red-500/20 border border-red-500/30'
                }`}
              >
                {uploadStatus === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
                <span className={uploadStatus === 'success' ? 'text-green-300' : 'text-red-300'}>
                  {uploadStatus === 'success' 
                    ? 'Game uploaded successfully!' 
                    : 'Please fill in all required fields and try again.'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                resetForm()
                setIsOpen(false)
              }}
              disabled={isUploading}
              className="text-gray-300 hover:text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  Upload Game
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

