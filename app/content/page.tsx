'use client'
import { Box, Card, CardContent, Typography, Grid, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Avatar, Button, CircularProgress, Paper, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material'
import { Dashboard, Assignment, Create, HourglassEmpty, ExitToApp, TrendingUp, Article } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

function sanitizeInput(input: string): string {
  return input
    .replace(/[<>"'&]/g, (match) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      }
      return entities[match] || match
    })
    .trim()
}

export default function ContentPage() {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [userTasks, setUserTasks] = useState<any[]>([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [contentText, setContentText] = useState('')
  const [contentCount, setContentCount] = useState(1)
  const [generatedContent, setGeneratedContent] = useState<any[]>([])
  const [showGeneratedContent, setShowGeneratedContent] = useState(false)
  const [selectedHeadline, setSelectedHeadline] = useState('')
  const [selectedCaption, setSelectedCaption] = useState('')
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([])
  const [selectedSeoScores, setSelectedSeoScores] = useState<any>({})
  const [showFinalContent, setShowFinalContent] = useState(false)
  const [editableHeadline, setEditableHeadline] = useState('')
  const [editableCaption, setEditableCaption] = useState('')
  const [editableHashtags, setEditableHashtags] = useState('')
  const [contentModalOpen, setContentModalOpen] = useState(false)
  const [selectedContentItem, setSelectedContentItem] = useState<any>(null)

  useEffect(() => {
    const checkAuth = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const data = await response.json()
          if (data.authenticated && data.user.role === 'Content Creator') {
            setAuthenticated(true)
            setUserData(data.user)
            fetchUserTasks(data.user.username)
            setLoading(false)
          } else {
            if (retryCount === 0) {
              setTimeout(() => checkAuth(1), 500)
              return
            }
            window.location.href = '/'
          }
        } else {
          if (retryCount === 0) {
            setTimeout(() => checkAuth(1), 500)
            return
          }
          window.location.href = '/'
        }
      } catch (error) {
        if (retryCount === 0) {
          setTimeout(() => checkAuth(1), 500)
          return
        }
        window.location.href = '/'
      } finally {
        if (retryCount > 0) {
          setLoading(false)
        }
      }
    }
    checkAuth()
  }, [])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/'
  }

  const fetchUserTasks = async (username: string) => {
    setTasksLoading(true)
    try {
      const response = await fetch(`/api/tasks/user?username=${username}`)
      if (response.ok) {
        const data = await response.json()
        setUserTasks(data.tasks)
      }
    } catch (error) {
      console.error('Error fetching user tasks:', error)
    } finally {
      setTasksLoading(false)
    }
  }

  const handleTaskClick = (task: any) => {
    setSelectedTask(task)
    setTaskModalOpen(true)
  }

  const handleCreateContent = () => {
    setTaskModalOpen(false)
    setActiveTab('content-creation')
  }

  const generateMockContent = () => {
    const mockHeadlines = [
      "Transform Your Business with Digital Innovation",
      "The Future of Technology is Here",
      "Unlock Your Potential with Smart Solutions",
      "Revolutionize Your Workflow Today",
      "Discover the Power of Automation",
      "Elevate Your Brand to New Heights",
      "Innovation Meets Excellence",
      "Your Success Story Starts Now",
      "Breaking Barriers with Technology",
      "The Next Generation of Business Solutions"
    ]

    const mockCaptions = [
      "Ready to take your business to the next level? Our cutting-edge solutions are designed to streamline your operations and boost productivity. Join thousands of satisfied customers who have already transformed their workflow.",
      "In today's fast-paced world, staying ahead means embracing innovation. Our platform offers the tools you need to succeed in the digital age. Experience the difference that smart technology can make.",
      "Success isn't just about working harder—it's about working smarter. Our comprehensive suite of tools helps you optimize every aspect of your business, from customer engagement to operational efficiency.",
      "The digital revolution is here, and it's time to be part of it. Our solutions are crafted to help businesses of all sizes thrive in an increasingly connected world. Don't get left behind.",
      "Every great achievement starts with a single step. Take yours today with our innovative platform that's designed to grow with your business. Your journey to success begins now."
    ]

    const mockHashtags = [
      "#Innovation #Technology #Business #Success #DigitalTransformation #Productivity #Growth #Future #Solutions #Excellence",
      "#TechTrends #BusinessGrowth #Innovation #DigitalSolutions #Automation #Efficiency #Success #Leadership #Transformation #Progress",
      "#SmartBusiness #TechInnovation #DigitalAge #BusinessSuccess #Productivity #Growth #Excellence #Future #Solutions #Leadership",
      "#BusinessTech #Innovation #DigitalTransformation #Success #Automation #Efficiency #Growth #Excellence #Future #Solutions",
      "#TechSolutions #BusinessGrowth #Innovation #DigitalFuture #Success #Productivity #Excellence #Leadership #Transformation #Progress"
    ]

    const content = []
    for (let i = 0; i < contentCount; i++) {
      content.push({
        id: i + 1,
        headline: mockHeadlines[i % mockHeadlines.length],
        caption: mockCaptions[i % mockCaptions.length],
        hashtags: mockHashtags[i % mockHashtags.length],
        seoScores: {
          headline: Math.floor(Math.random() * 40) + 60, // 60-99
          caption: Math.floor(Math.random() * 40) + 60,  // 60-99
          hashtags: Math.floor(Math.random() * 40) + 60  // 60-99
        },
        analytics: {
          headline: {
            wordCount: Math.floor(Math.random() * 5) + 6,
            powerWords: Math.floor(Math.random() * 3) + 1,
            emotionalWords: Math.floor(Math.random() * 2) + 1,
            commonWords: Math.floor(Math.random() * 4) + 3,
            uncommonWords: Math.floor(Math.random() * 2) + 1,
            sentimentPolarity: (Math.random() * 2 - 1).toFixed(2),
            readability: Math.floor(Math.random() * 30) + 70
          },
          caption: {
            wordCount: Math.floor(Math.random() * 20) + 25,
            powerWords: Math.floor(Math.random() * 5) + 2,
            emotionalWords: Math.floor(Math.random() * 4) + 2,
            commonWords: Math.floor(Math.random() * 15) + 15,
            uncommonWords: Math.floor(Math.random() * 5) + 3,
            sentimentPolarity: (Math.random() * 2 - 1).toFixed(2),
            readability: Math.floor(Math.random() * 30) + 70
          },
          hashtags: {
            wordCount: Math.floor(Math.random() * 5) + 8,
            powerWords: Math.floor(Math.random() * 4) + 3,
            emotionalWords: Math.floor(Math.random() * 2) + 1,
            commonWords: Math.floor(Math.random() * 3) + 2,
            uncommonWords: Math.floor(Math.random() * 3) + 4,
            sentimentPolarity: (Math.random() * 2 - 1).toFixed(2),
            readability: Math.floor(Math.random() * 20) + 80
          }
        }
      })
    }
    
    setGeneratedContent(content)
    setShowGeneratedContent(true)
    setSelectedHeadline('')
    setSelectedCaption('')
    setSelectedHashtags([])
    setSelectedSeoScores({})
    setShowFinalContent(false)
  }

  const handleSelectHeadline = (headline: string) => {
    setSelectedHeadline(headline)
    const content = generatedContent.find(c => c.headline === headline)
    if (content) {
      setSelectedSeoScores((prev: any) => ({ ...prev, headline: content.seoScores.headline }))
    }
  }

  const handleSelectCaption = (caption: string) => {
    setSelectedCaption(caption)
    const content = generatedContent.find(c => c.caption === caption)
    if (content) {
      setSelectedSeoScores((prev: any) => ({ ...prev, caption: content.seoScores.caption }))
    }
  }

  const handleSelectHashtags = (hashtags: string) => {
    if (selectedHashtags.includes(hashtags)) {
      setSelectedHashtags(selectedHashtags.filter(h => h !== hashtags))
      const content = generatedContent.find(c => c.hashtags === hashtags)
      if (content) {
        setSelectedSeoScores((prev: any) => {
          const newScores = { ...prev }
          if (newScores.hashtags) {
            newScores.hashtags = newScores.hashtags.filter((score: any) => score.hashtags !== hashtags)
          }
          return newScores
        })
      }
    } else {
      setSelectedHashtags([...selectedHashtags, hashtags])
      const content = generatedContent.find(c => c.hashtags === hashtags)
      if (content) {
        setSelectedSeoScores((prev: any) => ({
          ...prev,
          hashtags: [...(prev.hashtags || []), { hashtags, score: content.seoScores.hashtags }]
        }))
      }
    }
  }

  const createFinalContent = () => {
    setEditableHeadline(selectedHeadline)
    setEditableCaption(selectedCaption)
    setEditableHashtags(selectedHashtags.join(' '))
    setShowFinalContent(true)
  }

  const handleContentClick = (content: any) => {
    setSelectedContentItem(content)
    setContentModalOpen(true)
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Dashboard },
    { id: 'tasks', label: 'Tasks', icon: Assignment },
    { id: 'content-creation', label: 'Content Creation', icon: Create },
    { id: 'ongoing-approval', label: 'Ongoing Approval', icon: HourglassEmpty }
  ]

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress color="primary" />
      </Box>
    )
  }

  if (!authenticated) {
    return null
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header */}
      <AppBar position="static" sx={{ bgcolor: '#7b1fa2', zIndex: 1201 }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" color="white">
            Content Creator Dashboard
          </Typography>
          <Button 
            startIcon={<ExitToApp />}
            onClick={handleLogout}
            sx={{ color: 'white' }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content Area */}
      <Box sx={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <Paper sx={{ 
          width: 280, 
          bgcolor: 'background.paper',
          borderRight: 1,
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Profile Section */}
          <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Avatar sx={{ bgcolor: '#7b1fa2', width: 48, height: 48 }}>
                {userData?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" color="text.primary">
                  {userData?.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Content Creator
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Navigation Menu */}
          <List sx={{ flex: 1, py: 1 }}>
            {menuItems.map((item) => {
              const IconComponent = item.icon
              return (
                <ListItem 
                  key={item.id}
                  component="div"
                  onClick={() => setActiveTab(item.id)}
                  sx={{
                    mx: 1,
                    borderRadius: 1,
                    cursor: 'pointer',
                    bgcolor: activeTab === item.id ? 'rgba(123, 31, 162, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: activeTab === item.id ? 'rgba(123, 31, 162, 0.15)' : 'rgba(0, 0, 0, 0.04)'
                    }
                  }}
                >
                  <ListItemIcon>
                    <IconComponent sx={{ color: activeTab === item.id ? '#7b1fa2' : 'text.secondary' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label}
                    primaryTypographyProps={{
                      color: activeTab === item.id ? '#7b1fa2' : 'text.primary',
                      fontWeight: activeTab === item.id ? 600 : 400
                    }}
                  />
                </ListItem>
              )
            })}
          </List>
        </Paper>

        {/* Main Content */}
        <Box sx={{ flex: 1, p: 3, bgcolor: 'background.default' }}>
          <Typography variant="h4" gutterBottom color="#7b1fa2">
            {menuItems.find(item => item.id === activeTab)?.label}
          </Typography>
          
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3}>
                {/* Published Content - Large Card */}
                <Grid item xs={12} md={8}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '200px',
                      background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
                      color: 'white',
                      boxShadow: '0 8px 32px rgba(123, 31, 162, 0.3)',
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 3
                    }}>
                      <Box sx={{ 
                        position: 'absolute', 
                        top: -30, 
                        right: -30, 
                        width: 120, 
                        height: 120, 
                        borderRadius: '50%', 
                        background: 'rgba(255,255,255,0.1)' 
                      }} />
                      <CardContent sx={{ p: 3, height: '100%', display: 'flex', alignItems: 'center', zIndex: 1 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
                            23
                          </Typography>
                          <Typography variant="h5" sx={{ opacity: 0.9, mb: 2 }}>
                            Published Content
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TrendingUp sx={{ fontSize: 20 }} />
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              +8% from last week
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ 
                          width: 100, 
                          height: 100, 
                          borderRadius: '50%', 
                          background: 'rgba(255,255,255,0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Article sx={{ fontSize: 50, opacity: 0.7 }} />
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>

                {/* Quick Stats */}
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: 200 }}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ 
                        background: 'linear-gradient(135deg, #ff9800 0%, #ffc107 100%)',
                        color: 'white',
                        borderRadius: 3,
                        flex: 1,
                        boxShadow: '0 4px 20px rgba(255, 152, 0, 0.3)'
                      }}>
                        <CardContent sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                            1.2K
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Total Views
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ 
                        background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
                        color: 'white',
                        borderRadius: 3,
                        flex: 1,
                        boxShadow: '0 4px 20px rgba(76, 175, 80, 0.3)'
                      }}>
                        <CardContent sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                            4.8%
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Engagement Rate
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Box>
                </Grid>

                {/* Content Performance Chart */}
                <Grid item xs={12} md={8}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #2196f3 0%, #21cbf3 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(33, 150, 243, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                          Content Performance This Month
                        </Typography>
                        <Grid container spacing={2}>
                          {[
                            { label: 'Blog Posts', value: 12, max: 15, color: '#fff3e0' },
                            { label: 'Social Media', value: 28, max: 30, color: '#fff3e0' },
                            { label: 'Videos', value: 5, max: 8, color: '#fff3e0' },
                            { label: 'Infographics', value: 7, max: 10, color: '#fff3e0' }
                          ].map((item, index) => (
                            <Grid item xs={6} key={item.label}>
                              <Box sx={{ mb: 1 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                    {item.label}
                                  </Typography>
                                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                    {item.value}/{item.max}
                                  </Typography>
                                </Box>
                                <Box sx={{ height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4 }}>
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(item.value / item.max) * 100}%` }}
                                    transition={{ duration: 1, delay: index * 0.2 }}
                                    style={{
                                      height: '100%',
                                      background: 'rgba(255,255,255,0.8)',
                                      borderRadius: 4
                                    }}
                                  />
                                </Box>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>

                {/* Recent Activity */}
                <Grid item xs={12} md={4}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #673ab7 0%, #9c27b0 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(103, 58, 183, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                          Recent Activity
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {[
                            { action: 'Published', item: 'Blog Post', time: '2h ago' },
                            { action: 'Updated', item: 'Social Media', time: '4h ago' },
                            { action: 'Created', item: 'Video Script', time: '1d ago' },
                            { action: 'Reviewed', item: 'Content Draft', time: '2d ago' }
                          ].map((activity, index) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Box sx={{ 
                                width: 32, 
                                height: 32, 
                                borderRadius: '50%', 
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <Article sx={{ fontSize: 16 }} />
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {activity.action} {activity.item}
                                </Typography>
                                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                  {activity.time}
                                </Typography>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              </Grid>
            </motion.div>
          )}
          
          {activeTab === 'tasks' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {tasksLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress color="primary" />
                </Box>
              ) : userTasks.length === 0 ? (
                <Card sx={{ p: 4, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Typography variant="h5" color="#7b1fa2" gutterBottom>
                    No Tasks Assigned
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    You don't have any tasks assigned yet. Check back later!
                  </Typography>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {userTasks.map((task, index) => (
                    <Grid item xs={12} md={4} key={task.id}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <Card 
                          onClick={() => handleTaskClick(task)}
                          sx={{ 
                            background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
                            color: 'white',
                            borderRadius: 3,
                            boxShadow: '0 8px 32px rgba(123, 31, 162, 0.3)',
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: '0 12px 40px rgba(123, 31, 162, 0.4)'
                            },
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                              Task #{task.id.slice(-6)}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
                              {task.objectives.substring(0, 60)}...
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Due: {task.postingDate}
                            </Typography>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              )}
            </motion.div>
          )}
          
          {activeTab === 'content-creation' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {!showGeneratedContent ? (
                <Card sx={{ p: 4 }}>
                  <Typography variant="h5" color="#7b1fa2" gutterBottom>
                    Content Creation
                  </Typography>
                  <Grid container spacing={3} sx={{ mt: 1 }}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Content Context"
                        multiline
                        rows={6}
                        variant="outlined"
                        placeholder="Describe what content you want to create..."
                        value={contentText}
                        onChange={(e) => setContentText(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Number of Contents"
                        type="number"
                        variant="outlined"
                        value={contentCount}
                        onChange={(e) => setContentCount(parseInt(e.target.value) || 1)}
                        inputProps={{ min: 1, max: 10 }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button 
                        variant="contained"
                        onClick={generateMockContent}
                        sx={{ 
                          bgcolor: '#7b1fa2', 
                          '&:hover': { bgcolor: '#6a1b9a' },
                          borderRadius: 2,
                          px: 4,
                          py: 1.5
                        }}
                      >
                        Generate Content
                      </Button>
                    </Grid>
                  </Grid>
                </Card>
              ) : !showFinalContent ? (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                    <Typography variant="h4" color="#7b1fa2">
                      Generated Content
                    </Typography>
                    <Button 
                      variant="outlined"
                      onClick={() => setShowGeneratedContent(false)}
                      sx={{ 
                        color: '#7b1fa2',
                        borderColor: '#7b1fa2',
                        '&:hover': { 
                          bgcolor: 'rgba(123, 31, 162, 0.1)',
                          borderColor: '#7b1fa2'
                        }
                      }}
                    >
                      Back to Creation
                    </Button>
                  </Box>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={8}>
                      <Typography variant="h6" color="#7b1fa2" gutterBottom>
                        Available Content
                      </Typography>
                      <Grid container spacing={2}>
                        {generatedContent.map((content) => (
                          <Grid item xs={12} sm={6} key={content.id}>
                            <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: (content.id - 1) * 0.1 }}
                            >
                              <Card 
                                onClick={() => handleContentClick(content)}
                                sx={{ 
                                  cursor: 'pointer',
                                  border: '1px solid rgba(123, 31, 162, 0.2)',
                                  borderRadius: 3,
                                  '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: '0 8px 24px rgba(123, 31, 162, 0.2)'
                                  },
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                <CardContent sx={{ p: 3 }}>
                                  <Typography variant="subtitle2" color="#7b1fa2" gutterBottom>
                                    Content #{content.id}
                                  </Typography>
                                  <Typography variant="h6" sx={{ 
                                    fontWeight: 'bold',
                                    lineHeight: 1.3,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                  }}>
                                    {content.headline}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                    Click to view details
                                  </Typography>
                                </CardContent>
                              </Card>
                            </motion.div>
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                    
                    <Grid item xs={12} md={4}>
                      <Box sx={{ position: 'sticky', top: 20 }}>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 3, textAlign: 'center' }}>
                          Selected Items
                        </Typography>
                        <Card sx={{ 
                          background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
                          border: '2px solid #7b1fa2',
                          borderRadius: 4,
                          overflow: 'hidden',
                          boxShadow: '0 8px 32px rgba(123, 31, 162, 0.15)'
                        }}>
                          <Box sx={{ 
                            background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
                            p: 2,
                            color: 'white',
                            textAlign: 'center'
                          }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                              Content Selection
                            </Typography>
                          </Box>
                          
                          <Box sx={{ p: 3 }}>
                            <Box sx={{ mb: 3 }}>
                              <Card sx={{ border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                                <Box sx={{ bgcolor: '#7b1fa2', p: 1.5 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold' }}>
                                      Headline
                                    </Typography>
                                    {selectedSeoScores.headline && (
                                      <Box sx={{ 
                                        px: 1.5, 
                                        py: 0.5, 
                                        borderRadius: 1, 
                                        bgcolor: 'rgba(255,255,255,0.2)'
                                      }}>
                                        <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.7rem' }}>
                                          SEO: {selectedSeoScores.headline}
                                        </Typography>
                                      </Box>
                                    )}
                                  </Box>
                                </Box>
                                <Box sx={{ p: 2 }}>
                                  {selectedHeadline ? (
                                    <Typography variant="body2" sx={{ lineHeight: 1.4 }}>
                                      {selectedHeadline}
                                    </Typography>
                                  ) : (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center' }}>
                                      No headline selected
                                    </Typography>
                                  )}
                                </Box>
                              </Card>
                            </Box>
                            
                            <Box sx={{ mb: 3 }}>
                              <Card sx={{ border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                                <Box sx={{ bgcolor: '#7b1fa2', p: 1.5 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold' }}>
                                      Caption
                                    </Typography>
                                    {selectedSeoScores.caption && (
                                      <Box sx={{ 
                                        px: 1.5, 
                                        py: 0.5, 
                                        borderRadius: 1, 
                                        bgcolor: 'rgba(255,255,255,0.2)'
                                      }}>
                                        <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.7rem' }}>
                                          SEO: {selectedSeoScores.caption}
                                        </Typography>
                                      </Box>
                                    )}
                                  </Box>
                                </Box>
                                <Box sx={{ p: 2 }}>
                                  {selectedCaption ? (
                                    <Typography variant="body2" sx={{ 
                                      lineHeight: 1.4,
                                      display: '-webkit-box',
                                      WebkitLineClamp: 3,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden'
                                    }}>
                                      {selectedCaption}
                                    </Typography>
                                  ) : (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center' }}>
                                      No caption selected
                                    </Typography>
                                  )}
                                </Box>
                              </Card>
                            </Box>
                            
                            <Box sx={{ mb: 3 }}>
                              <Card sx={{ border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                                <Box sx={{ bgcolor: '#7b1fa2', p: 1.5 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold' }}>
                                      Hashtags ({selectedHashtags.length})
                                    </Typography>
                                    {selectedSeoScores.hashtags && selectedSeoScores.hashtags.length > 0 && (
                                      <Box sx={{ 
                                        px: 1.5, 
                                        py: 0.5, 
                                        borderRadius: 1, 
                                        bgcolor: 'rgba(255,255,255,0.2)'
                                      }}>
                                        <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.7rem' }}>
                                          AVG: {Math.round(selectedSeoScores.hashtags.reduce((sum: number, item: any) => sum + item.score, 0) / selectedSeoScores.hashtags.length)}
                                        </Typography>
                                      </Box>
                                    )}
                                  </Box>
                                </Box>
                                <Box sx={{ p: 2 }}>
                                  {selectedHashtags.length > 0 ? (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                      {selectedHashtags.map((hashtag, index) => {
                                        const seoData = selectedSeoScores.hashtags?.find((h: any) => h.hashtags === hashtag)
                                        return (
                                          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="caption" sx={{ 
                                              color: '#7b1fa2',
                                              flex: 1,
                                              fontWeight: 500
                                            }}>
                                              Set {index + 1}: {hashtag.substring(0, 35)}...
                                            </Typography>
                                            {seoData && (
                                              <Box sx={{ 
                                                px: 1, 
                                                py: 0.25, 
                                                borderRadius: 1, 
                                                bgcolor: seoData.score >= 80 ? '#4caf50' : seoData.score >= 70 ? '#ff9800' : '#f44336',
                                                color: 'white'
                                              }}>
                                                <Typography variant="caption" sx={{ fontWeight: 'bold', fontSize: '0.65rem' }}>
                                                  {seoData.score}
                                                </Typography>
                                              </Box>
                                            )}
                                          </Box>
                                        )
                                      })}
                                    </Box>
                                  ) : (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center' }}>
                                      No hashtags selected
                                    </Typography>
                                  )}
                                </Box>
                              </Card>
                            </Box>
                            
                            {(selectedHeadline && selectedCaption && selectedHashtags.length > 0) && (
                              <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                onClick={createFinalContent}
                                sx={{
                                  bgcolor: '#7b1fa2',
                                  py: 1.5,
                                  borderRadius: 3,
                                  fontWeight: 'bold',
                                  fontSize: '1rem',
                                  boxShadow: '0 4px 16px rgba(123, 31, 162, 0.3)',
                                  '&:hover': { 
                                    bgcolor: '#6a1b9a',
                                    boxShadow: '0 6px 20px rgba(123, 31, 162, 0.4)'
                                  }
                                }}
                              >
                                Create Final Content
                              </Button>
                            )}
                          </Box>
                        </Card>
                      </Box>
                    </Grid>
                  </Grid>
                  
                </Box>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                      <Typography variant="h4" color="#7b1fa2">
                        Final Content
                      </Typography>
                      <Button 
                        variant="outlined"
                        onClick={() => setShowFinalContent(false)}
                        sx={{ 
                          color: '#7b1fa2',
                          borderColor: '#7b1fa2',
                          '&:hover': { 
                            bgcolor: 'rgba(123, 31, 162, 0.1)',
                            borderColor: '#7b1fa2'
                          }
                        }}
                      >
                        Back to Selection
                      </Button>
                    </Box>
                    
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
                      border: '2px solid #7b1fa2',
                      borderRadius: 4,
                      overflow: 'hidden'
                    }}>
                      <Box sx={{ 
                        background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
                        p: 3,
                        color: 'white',
                        textAlign: 'center'
                      }}>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          Your Final Content
                        </Typography>
                      </Box>
                      
                      <CardContent sx={{ p: 4 }}>
                        <Grid container spacing={4}>
                          <Grid item xs={12}>
                            <Box sx={{ mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Typography variant="h6" color="#7b1fa2" sx={{ 
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  letterSpacing: 1
                                }}>
                                  Headline
                                </Typography>
                                {selectedSeoScores.headline && (
                                  <Box sx={{ 
                                    px: 2, 
                                    py: 0.5, 
                                    borderRadius: 2, 
                                    bgcolor: selectedSeoScores.headline >= 80 ? '#4caf50' : selectedSeoScores.headline >= 70 ? '#ff9800' : '#f44336',
                                    color: 'white'
                                  }}>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                      SEO: {selectedSeoScores.headline}/100
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                              <Box sx={{ borderBottom: '2px solid #7b1fa2', pb: 1 }} />
                            </Box>
                            <TextField
                              fullWidth
                              multiline
                              rows={2}
                              value={editableHeadline}
                              onChange={(e) => setEditableHeadline(e.target.value)}
                              variant="outlined"
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  fontSize: '1.1rem',
                                  fontWeight: 'bold'
                                }
                              }}
                            />
                          </Grid>
                          
                          <Grid item xs={12}>
                            <Box sx={{ mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Typography variant="h6" color="#7b1fa2" sx={{ 
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  letterSpacing: 1
                                }}>
                                  Caption
                                </Typography>
                                {selectedSeoScores.caption && (
                                  <Box sx={{ 
                                    px: 2, 
                                    py: 0.5, 
                                    borderRadius: 2, 
                                    bgcolor: selectedSeoScores.caption >= 80 ? '#4caf50' : selectedSeoScores.caption >= 70 ? '#ff9800' : '#f44336',
                                    color: 'white'
                                  }}>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                      SEO: {selectedSeoScores.caption}/100
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                              <Box sx={{ borderBottom: '2px solid #7b1fa2', pb: 1 }} />
                            </Box>
                            <TextField
                              fullWidth
                              multiline
                              rows={5}
                              value={editableCaption}
                              onChange={(e) => setEditableCaption(e.target.value)}
                              variant="outlined"
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  lineHeight: 1.6
                                }
                              }}
                            />
                          </Grid>
                          
                          <Grid item xs={12}>
                            <Box sx={{ mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Typography variant="h6" color="#7b1fa2" sx={{ 
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  letterSpacing: 1
                                }}>
                                  Hashtags
                                </Typography>
                                {selectedSeoScores.hashtags && selectedSeoScores.hashtags.length > 0 && (
                                  <Box sx={{ 
                                    px: 2, 
                                    py: 0.5, 
                                    borderRadius: 2, 
                                    bgcolor: selectedSeoScores.hashtags[0].score >= 80 ? '#4caf50' : selectedSeoScores.hashtags[0].score >= 70 ? '#ff9800' : '#f44336',
                                    color: 'white'
                                  }}>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                      SEO: {Math.round(selectedSeoScores.hashtags.reduce((sum: number, item: any) => sum + item.score, 0) / selectedSeoScores.hashtags.length)}/100
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                              <Box sx={{ borderBottom: '2px solid #7b1fa2', pb: 1 }} />
                            </Box>
                            <TextField
                              fullWidth
                              multiline
                              rows={3}
                              value={editableHashtags}
                              onChange={(e) => setEditableHashtags(e.target.value)}
                              variant="outlined"
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  color: '#7b1fa2',
                                  fontWeight: 500
                                }
                              }}
                            />
                          </Grid>
                        </Grid>
                      </CardContent>
                      
                      <Box sx={{ p: 4, bgcolor: 'rgba(123, 31, 162, 0.05)', borderTop: '1px solid rgba(123, 31, 162, 0.2)' }}>
                        <Grid container spacing={3}>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="outlined"
                              size="large"
                              sx={{
                                color: '#7b1fa2',
                                borderColor: '#7b1fa2',
                                py: 1.5,
                                borderRadius: 3,
                                '&:hover': {
                                  bgcolor: 'rgba(123, 31, 162, 0.1)',
                                  borderColor: '#7b1fa2'
                                }
                              }}
                            >
                              Save Draft
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="contained"
                              size="large"
                              onClick={async () => {
                                try {
                                  const contentData = {
                                    id: Date.now().toString(),
                                    title: sanitizeInput(editableHeadline),
                                    content: sanitizeInput(editableCaption + ' ' + editableHashtags),
                                    authorId: sanitizeInput(userData?.username || 'Unknown'),
                                    timestamp: Date.now()
                                  };

                                  const response = await fetch('/api/approval-contents', {
                                    method: 'POST',
                                    headers: {
                                      'Content-Type': 'application/json',
                                      'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
                                    },
                                    body: JSON.stringify(contentData)
                                  });

                                  if (response.ok) {
                                    alert('Content submitted for approval successfully!');
                                    setActiveTab('dashboard');
                                    setShowGeneratedContent(false);
                                    setShowFinalContent(false);
                                  } else {
                                    alert('Failed to submit content. Please try again.');
                                  }
                                } catch (error) {
                                  console.error('Error submitting content:', error);
                                  alert('Error submitting content. Please try again.');
                                }
                              }}
                              sx={{
                                bgcolor: '#7b1fa2',
                                py: 1.5,
                                borderRadius: 3,
                                '&:hover': { bgcolor: '#6a1b9a' }
                              }}
                            >
                              Submit for Approval
                            </Button>
                          </Grid>
                        </Grid>
                      </Box>
                    </Card>
                  </Box>
                </motion.div>
              )}
            </motion.div>
          )}
          
          {activeTab !== 'dashboard' && activeTab !== 'tasks' && activeTab !== 'content-creation' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
            </motion.div>
          )}
          
          {activeTab !== 'dashboard' && activeTab !== 'tasks' && activeTab !== 'content-creation' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 4, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h5" color="#7b1fa2" gutterBottom>
                  {menuItems.find(item => item.id === activeTab)?.label}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  This section will be implemented with full functionality.
                </Typography>
              </Card>
            </motion.div>
          )}
        </Box>
      </Box>

      {/* Footer */}
      <Box sx={{ 
        bgcolor: '#7b1fa2', 
        color: 'white', 
        p: 2, 
        textAlign: 'center',
        borderTop: 1,
        borderColor: 'divider'
      }}>
        <Typography variant="body2">
          © 2024 Content Management System. All rights reserved.
        </Typography>
      </Box>

      {/* Task Details Modal */}
      <Dialog open={taskModalOpen} onClose={() => setTaskModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#7b1fa2', color: 'white' }}>
          Task Details
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {selectedTask && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Objectives:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.objectives}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Target Audience:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.targetAudience}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Gender:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.gender}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Age Range:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedTask.ageRange?.[0]} - {selectedTask.ageRange?.[1]} years
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Posting Date:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.postingDate}</Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTaskModalOpen(false)}>Close</Button>
          <Button 
            onClick={handleCreateContent}
            variant="contained"
            sx={{ bgcolor: '#7b1fa2', '&:hover': { bgcolor: '#6a1b9a' } }}
          >
            Create Content
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Content Details Modal */}
      <Dialog open={contentModalOpen} onClose={() => setContentModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#7b1fa2', color: 'white' }}>
          Content #{selectedContentItem?.id} Details
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {selectedContentItem && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', mt: 2, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                  <Box sx={{ flex: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" color="#7b1fa2">
                        Headline
                      </Typography>
                      <Button
                        variant={selectedHeadline === selectedContentItem.headline ? 'contained' : 'outlined'}
                        onClick={() => handleSelectHeadline(selectedContentItem.headline)}
                        sx={{
                          bgcolor: selectedHeadline === selectedContentItem.headline ? '#7b1fa2' : 'transparent',
                          color: selectedHeadline === selectedContentItem.headline ? 'white' : '#7b1fa2',
                          borderColor: '#7b1fa2'
                        }}
                      >
                        {selectedHeadline === selectedContentItem.headline ? 'Selected' : 'Select'}
                      </Button>
                    </Box>
                    <Typography variant="body1" sx={{ p: 2, bgcolor: 'rgba(123, 31, 162, 0.05)', borderRadius: 2 }}>
                      {selectedContentItem.headline}
                    </Typography>
                  </Box>
                  <Box sx={{ width: 220, p: 3, bgcolor: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)', borderLeft: '1px solid #e0e0e0', boxShadow: 'inset 2px 0 4px rgba(123, 31, 162, 0.1)' }}>
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 1 }}>SEO Score</Typography>
                      <Box sx={{ position: 'relative', display: 'inline-block' }}>
                        <Box sx={{ 
                          width: 60, 
                          height: 60, 
                          borderRadius: '50%', 
                          background: `conic-gradient(${selectedContentItem.seoScores.headline >= 80 ? '#4caf50' : selectedContentItem.seoScores.headline >= 70 ? '#ff9800' : '#f44336'} ${selectedContentItem.seoScores.headline * 3.6}deg, #e0e0e0 0deg)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative'
                        }}>
                          <Box sx={{ 
                            width: 45, 
                            height: 45, 
                            borderRadius: '50%', 
                            bgcolor: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>
                              {selectedContentItem.seoScores.headline}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ bgcolor: 'white', borderRadius: 2, p: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 2, textAlign: 'center' }}>Analytics</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Words:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.wordCount}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Power:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.powerWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Emotional:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.emotionalWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Common:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.commonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Uncommon:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.uncommonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Sentiment:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.sentimentPolarity}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Readability:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.headline.readability}%</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                  <Box sx={{ flex: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" color="#7b1fa2">
                        Caption
                      </Typography>
                      <Button
                        variant={selectedCaption === selectedContentItem.caption ? 'contained' : 'outlined'}
                        onClick={() => handleSelectCaption(selectedContentItem.caption)}
                        sx={{
                          bgcolor: selectedCaption === selectedContentItem.caption ? '#7b1fa2' : 'transparent',
                          color: selectedCaption === selectedContentItem.caption ? 'white' : '#7b1fa2',
                          borderColor: '#7b1fa2'
                        }}
                      >
                        {selectedCaption === selectedContentItem.caption ? 'Selected' : 'Select'}
                      </Button>
                    </Box>
                    <Typography variant="body1" sx={{ p: 2, bgcolor: 'rgba(123, 31, 162, 0.05)', borderRadius: 2, lineHeight: 1.6 }}>
                      {selectedContentItem.caption}
                    </Typography>
                  </Box>
                  <Box sx={{ width: 220, p: 3, bgcolor: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)', borderLeft: '1px solid #e0e0e0', boxShadow: 'inset 2px 0 4px rgba(123, 31, 162, 0.1)' }}>
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 1 }}>SEO Score</Typography>
                      <Box sx={{ position: 'relative', display: 'inline-block' }}>
                        <Box sx={{ 
                          width: 60, 
                          height: 60, 
                          borderRadius: '50%', 
                          background: `conic-gradient(${selectedContentItem.seoScores.caption >= 80 ? '#4caf50' : selectedContentItem.seoScores.caption >= 70 ? '#ff9800' : '#f44336'} ${selectedContentItem.seoScores.caption * 3.6}deg, #e0e0e0 0deg)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative'
                        }}>
                          <Box sx={{ 
                            width: 45, 
                            height: 45, 
                            borderRadius: '50%', 
                            bgcolor: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>
                              {selectedContentItem.seoScores.caption}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ bgcolor: 'white', borderRadius: 2, p: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 2, textAlign: 'center' }}>Analytics</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Words:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.wordCount}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Power:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.powerWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Emotional:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.emotionalWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Common:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.commonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Uncommon:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.uncommonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Sentiment:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.sentimentPolarity}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Readability:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.caption.readability}%</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
                  <Box sx={{ flex: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" color="#7b1fa2">
                        Hashtags
                      </Typography>
                      <Button
                        variant={selectedHashtags.includes(selectedContentItem.hashtags) ? 'contained' : 'outlined'}
                        onClick={() => handleSelectHashtags(selectedContentItem.hashtags)}
                        sx={{
                          bgcolor: selectedHashtags.includes(selectedContentItem.hashtags) ? '#7b1fa2' : 'transparent',
                          color: selectedHashtags.includes(selectedContentItem.hashtags) ? 'white' : '#7b1fa2',
                          borderColor: '#7b1fa2'
                        }}
                      >
                        {selectedHashtags.includes(selectedContentItem.hashtags) ? 'Selected' : 'Select'}
                      </Button>
                    </Box>
                    <Typography variant="body2" sx={{ p: 2, bgcolor: 'rgba(123, 31, 162, 0.05)', borderRadius: 2, color: '#7b1fa2', fontWeight: 500 }}>
                      {selectedContentItem.hashtags}
                    </Typography>
                  </Box>
                  <Box sx={{ width: 220, p: 3, bgcolor: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)', borderLeft: '1px solid #e0e0e0', boxShadow: 'inset 2px 0 4px rgba(123, 31, 162, 0.1)' }}>
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 1 }}>SEO Score</Typography>
                      <Box sx={{ position: 'relative', display: 'inline-block' }}>
                        <Box sx={{ 
                          width: 60, 
                          height: 60, 
                          borderRadius: '50%', 
                          background: `conic-gradient(${selectedContentItem.seoScores.hashtags >= 80 ? '#4caf50' : selectedContentItem.seoScores.hashtags >= 70 ? '#ff9800' : '#f44336'} ${selectedContentItem.seoScores.hashtags * 3.6}deg, #e0e0e0 0deg)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative'
                        }}>
                          <Box sx={{ 
                            width: 45, 
                            height: 45, 
                            borderRadius: '50%', 
                            bgcolor: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>
                              {selectedContentItem.seoScores.hashtags}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ bgcolor: 'white', borderRadius: 2, p: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 2, textAlign: 'center' }}>Analytics</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Words:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.wordCount}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Power:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.powerWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Emotional:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.emotionalWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Common:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.commonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Uncommon:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.uncommonWords}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Sentiment:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.sentimentPolarity}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: '#666' }}>Readability:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>{selectedContentItem.analytics.hashtags.readability}%</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setContentModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}