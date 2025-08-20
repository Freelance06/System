'use client'
import { Box, Card, CardContent, Typography, Grid, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Avatar, Button, CircularProgress, Paper } from '@mui/material'
import { Dashboard, Brush, Folder, Assignment, Analytics, ExitToApp, Palette, Image, Star } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function GraphicsPage() {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    const checkAuth = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const data = await response.json()
          if (data.authenticated && data.user.role === 'Graphics Designer') {
            setAuthenticated(true)
            setUserData(data.user)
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

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Dashboard },
    { id: 'design', label: 'Design Tools', icon: Brush },
    { id: 'assets', label: 'Asset Library', icon: Folder },
    { id: 'projects', label: 'Projects', icon: Assignment },
    { id: 'analytics', label: 'Analytics', icon: Analytics }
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
      <AppBar position="static" sx={{ bgcolor: '#512da8', zIndex: 1201 }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" color="white">
            Graphics Designer Dashboard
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
              <Avatar sx={{ bgcolor: '#512da8', width: 48, height: 48 }}>
                {userData?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" color="text.primary">
                  {userData?.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Graphics Designer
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
                    bgcolor: activeTab === item.id ? 'rgba(81, 45, 168, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: activeTab === item.id ? 'rgba(81, 45, 168, 0.15)' : 'rgba(0, 0, 0, 0.04)'
                    }
                  }}
                >
                  <ListItemIcon>
                    <IconComponent sx={{ color: activeTab === item.id ? '#512da8' : 'text.secondary' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label}
                    primaryTypographyProps={{
                      color: activeTab === item.id ? '#512da8' : 'text.primary',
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
          <Typography variant="h4" gutterBottom color="#512da8">
            {menuItems.find(item => item.id === activeTab)?.label}
          </Typography>
          
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3}>
                {/* Active Projects - Large Card */}
                <Grid item xs={12} md={8}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '200px',
                      background: 'linear-gradient(135deg, #512da8 0%, #673ab7 100%)',
                      color: 'white',
                      boxShadow: '0 8px 32px rgba(81, 45, 168, 0.3)',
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
                            15
                          </Typography>
                          <Typography variant="h5" sx={{ opacity: 0.9, mb: 2 }}>
                            Active Projects
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Palette sx={{ fontSize: 20 }} />
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              +3 new this week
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
                          <Palette sx={{ fontSize: 50, opacity: 0.7 }} />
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
                            128
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Assets Created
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
                            4.9
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Client Rating
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Box>
                </Grid>

                {/* Project Types Chart */}
                <Grid item xs={12} md={8}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #e91e63 0%, #f06292 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(233, 30, 99, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                          Project Types This Month
                        </Typography>
                        <Grid container spacing={2}>
                          {[
                            { label: 'Logos', value: 8, max: 10, color: '#fff3e0' },
                            { label: 'Banners', value: 15, max: 20, color: '#fff3e0' },
                            { label: 'Illustrations', value: 6, max: 8, color: '#fff3e0' },
                            { label: 'UI/UX', value: 12, max: 15, color: '#fff3e0' }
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

                {/* Tools & Software */}
                <Grid item xs={12} md={4}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #00bcd4 0%, #26c6da 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(0, 188, 212, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                          Tools & Software
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {[
                            { tool: 'Adobe Photoshop', usage: '95%' },
                            { tool: 'Illustrator', usage: '88%' },
                            { tool: 'Figma', usage: '76%' },
                            { tool: 'After Effects', usage: '62%' }
                          ].map((item, index) => (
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
                                <Brush sx={{ fontSize: 16 }} />
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {item.tool}
                                </Typography>
                                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                  {item.usage} usage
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
          
          {activeTab !== 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 4, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h5" color="#512da8" gutterBottom>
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
        bgcolor: '#512da8', 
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
    </Box>
  )
}