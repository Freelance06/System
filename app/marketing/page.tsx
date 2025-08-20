'use client'
import { Box, Card, CardContent, Typography, Grid, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Avatar, Button, CircularProgress, Paper, Chip, TextField, FormControl, InputLabel, Select, MenuItem, Slider, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import { Dashboard, CalendarMonth, CheckCircle, Assignment, Article, PostAdd, ExitToApp, TrendingUp, Group, Schedule, Brush, ContentPaste, Add, ExpandMore, ChevronLeft, ChevronRight, Today } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

export default function MarketingPage() {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [taskDropdownOpen, setTaskDropdownOpen] = useState(false)
  const [ageRange, setAgeRange] = useState<number[]>([18, 65])
  const [taskLoading, setTaskLoading] = useState(false)
  const [taskFormData, setTaskFormData] = useState({
    objectives: '',
    targetAudience: '',
    gender: '',
    postingDate: '',
    assignedTo: ''
  })
  const [currentDate, setCurrentDate] = useState(new Date())
  const [calendarView, setCalendarView] = useState('month')
  const [tasks, setTasks] = useState<any[]>([])
  const [contentCreators, setContentCreators] = useState<string[]>([])
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editingPostingDate, setEditingPostingDate] = useState('')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [approvalContents, setApprovalContents] = useState<any[]>([])
  const [selectedContent, setSelectedContent] = useState<any>(null)
  const [contentModalOpen, setContentModalOpen] = useState(false)

  useEffect(() => {
    const checkAuth = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const data = await response.json()
          if (data.authenticated && data.user.role === 'Marketing Lead') {
            setAuthenticated(true)
            setUserData(data.user)
            fetchTasks()
            fetchContentCreators()
            fetchApprovalContents()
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

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks/fetch')
      if (response.ok) {
        const data = await response.json()
        setTasks(data.tasks)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const fetchContentCreators = async () => {
    try {
      const response = await fetch('/api/users/content-creators')
      if (response.ok) {
        const data = await response.json()
        setContentCreators(data.contentCreators)
      }
    } catch (error) {
      console.error('Error fetching content creators:', error)
    }
  }

  const fetchApprovalContents = async () => {
    try {
      const response = await fetch('/api/approval-contents')
      if (response.ok) {
        const data = await response.json()
        setApprovalContents(data.contents)
      }
    } catch (error) {
      console.error('Error fetching approval contents:', error)
    }
  }

  const handleContentClick = (content: any) => {
    setSelectedContent(content)
    setContentModalOpen(true)
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/'
  }

  const handleSetTaskClick = () => {
    setTaskDropdownOpen(!taskDropdownOpen)
  }

  const handleTaskSelect = (taskType: string) => {
    setActiveTab(taskType)
    setTaskDropdownOpen(false)
  }

  const handleAgeRangeChange = (event: Event, newValue: number | number[]) => {
    setAgeRange(newValue as number[])
  }

  const getAgeGroupLabel = (minAge: number, maxAge: number) => {
    const groups = []
    
    if (minAge <= 3 && maxAge >= 1) groups.push('Toddlers')
    if (minAge <= 12 && maxAge >= 4) groups.push('Kiddies')
    if (minAge <= 19 && maxAge >= 13) groups.push('Teens')
    if (minAge <= 59 && maxAge >= 20) groups.push('Adults')
    if (maxAge >= 60) groups.push('Oldies')
    
    return groups.length > 0 ? groups.join(' & ') : 'Custom Range'
  }

  const handleTaskFormChange = (field: string, value: string) => {
    setTaskFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmitContentTask = async () => {
    setTaskLoading(true)
    try {
      const response = await fetch('/api/tasks/content-creator', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
        },
        body: JSON.stringify({
          ...taskFormData,
          ageRange,
          assignedBy: userData?.username
        })
      })
      
      if (response.ok) {
        toast.success('Content creator task assigned successfully!')
        setTaskFormData({
          objectives: '',
          targetAudience: '',
          gender: '',
          postingDate: '',
          assignedTo: ''
        })
        setAgeRange([18, 65])
        fetchTasks() // Refresh tasks after creating new one
      } else {
        toast.error('Failed to assign task')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setTaskLoading(false)
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setFullYear(prev.getFullYear() - 1)
      } else {
        newDate.setFullYear(prev.getFullYear() + 1)
      }
      return newDate
    })
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    const days = []
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }
    
    return days
  }

  const getTasksForDate = (dateString: string) => {
    return tasks.filter(task => task.postingDate === dateString)
  }

  const handleTaskClick = (task: any) => {
    setSelectedTask(task)
    setEditingPostingDate(task.postingDate)
    setTaskModalOpen(true)
  }

  const handleUpdatePostingDate = async () => {
    if (!selectedTask) return
    
    setUpdateLoading(true)
    try {
      const response = await fetch('/api/tasks/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: selectedTask.id,
          assignedTo: selectedTask.assignedTo,
          postingDate: editingPostingDate
        })
      })
      
      if (response.ok) {
        toast.success('Posting date updated successfully!')
        setTaskModalOpen(false)
        fetchTasks()
      } else {
        toast.error('Failed to update posting date')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setUpdateLoading(false)
    }
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Dashboard },
    { id: 'calendar', label: 'Content Calendar', icon: CalendarMonth },
    { id: 'approval', label: 'Approval of Contents', icon: CheckCircle },
    { id: 'settask', label: 'Set Task', icon: Assignment, hasDropdown: true },
    { id: 'approved', label: 'Approved Contents', icon: Article },
    { id: 'posted', label: 'Posted Contents', icon: PostAdd }
  ]

  const taskItems = [
    { id: 'content-creator-task', label: 'Content Creator Task', icon: ContentPaste },
    { id: 'graphics-designer-task', label: 'Graphics Designer Task', icon: Brush }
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
      <AppBar position="static" sx={{ bgcolor: '#c2185b', zIndex: 1201 }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" color="white">
            Marketing Lead Dashboard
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
              <Avatar sx={{ bgcolor: '#c2185b', width: 48, height: 48 }}>
                {userData?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" color="text.primary">
                  {userData?.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Marketing Lead
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Navigation Menu */}
          <List sx={{ flex: 1, py: 1 }}>
            {menuItems.map((item) => {
              const IconComponent = item.icon
              const isTaskActive = taskItems.some(task => task.id === activeTab)
              const isActive = activeTab === item.id || (item.id === 'settask' && isTaskActive)
              
              return (
                <Box key={item.id}>
                  <ListItem 
                    component="div"
                    onClick={item.hasDropdown ? handleSetTaskClick : () => setActiveTab(item.id)}
                    sx={{
                      mx: 1,
                      borderRadius: 1,
                      cursor: 'pointer',
                      bgcolor: isActive ? 'rgba(194, 24, 91, 0.1)' : 'transparent',
                      '&:hover': {
                        bgcolor: isActive ? 'rgba(194, 24, 91, 0.15)' : 'rgba(0, 0, 0, 0.04)'
                      }
                    }}
                  >
                    <ListItemIcon>
                      <IconComponent sx={{ color: isActive ? '#c2185b' : 'text.secondary' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.label}
                      primaryTypographyProps={{
                        color: isActive ? '#c2185b' : 'text.primary',
                        fontWeight: isActive ? 600 : 400
                      }}
                    />
                    {item.hasDropdown && (
                      <motion.div
                        animate={{ rotate: taskDropdownOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ExpandMore sx={{ color: 'text.secondary' }} />
                      </motion.div>
                    )}
                  </ListItem>
                  
                  {/* Task Dropdown */}
                  {item.hasDropdown && (
                    <AnimatePresence>
                      {taskDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <List sx={{ pl: 2 }}>
                            {taskItems.map((taskItem) => {
                              const TaskIconComponent = taskItem.icon
                              return (
                                <ListItem 
                                  key={taskItem.id}
                                  component="div"
                                  onClick={() => handleTaskSelect(taskItem.id)}
                                  sx={{
                                    mx: 1,
                                    borderRadius: 1,
                                    cursor: 'pointer',
                                    bgcolor: activeTab === taskItem.id ? 'rgba(194, 24, 91, 0.1)' : 'transparent',
                                    '&:hover': {
                                      bgcolor: activeTab === taskItem.id ? 'rgba(194, 24, 91, 0.15)' : 'rgba(0, 0, 0, 0.04)'
                                    }
                                  }}
                                >
                                  <ListItemIcon>
                                    <TaskIconComponent sx={{ 
                                      color: activeTab === taskItem.id ? '#c2185b' : 'text.secondary',
                                      fontSize: 20
                                    }} />
                                  </ListItemIcon>
                                  <ListItemText 
                                    primary={taskItem.label}
                                    primaryTypographyProps={{
                                      color: activeTab === taskItem.id ? '#c2185b' : 'text.primary',
                                      fontWeight: activeTab === taskItem.id ? 600 : 400,
                                      fontSize: '0.875rem'
                                    }}
                                  />
                                </ListItem>
                              )
                            })}
                          </List>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </Box>
              )
            })}
          </List>
        </Paper>

        {/* Main Content */}
        <Box sx={{ flex: 1, p: 3, bgcolor: 'background.default' }}>
          <Typography variant="h4" gutterBottom color="#c2185b">
            {menuItems.find(item => item.id === activeTab)?.label || 
             taskItems.find(item => item.id === activeTab)?.label}
          </Typography>
          
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3}>
                {/* Total Posted Content - Large Card */}
                <Grid item xs={12} md={8}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '200px',
                      background: 'linear-gradient(135deg, #c2185b 0%, #e91e63 100%)',
                      color: 'white',
                      boxShadow: '0 8px 32px rgba(194, 24, 91, 0.3)',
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
                            47
                          </Typography>
                          <Typography variant="h5" sx={{ opacity: 0.9, mb: 2 }}>
                            Total Posted Content
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TrendingUp sx={{ fontSize: 20 }} />
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              +12% from last month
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
                          <PostAdd sx={{ fontSize: 50, opacity: 0.7 }} />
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
                        background: 'linear-gradient(135deg, #1976d2 0%, #2196f3 100%)',
                        color: 'white',
                        borderRadius: 3,
                        flex: 1,
                        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)'
                      }}>
                        <CardContent sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                            24
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Active Campaigns
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ 
                        background: 'linear-gradient(135deg, #388e3c 0%, #4caf50 100%)',
                        color: 'white',
                        borderRadius: 3,
                        flex: 1,
                        boxShadow: '0 4px 20px rgba(56, 142, 60, 0.3)'
                      }}>
                        <CardContent sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                            89%
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Success Rate
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Box>
                </Grid>

                {/* Approval of Content - Expanded Card */}
                <Grid item xs={12} md={8}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #ff9800 0%, #ffc107 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(255, 152, 0, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                          <CheckCircle sx={{ fontSize: 32, mr: 2 }} />
                          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                            Approval of Content
                          </Typography>
                        </Box>
                        <Grid container spacing={3}>
                          <Grid item xs={6}>
                            <Box sx={{ 
                              textAlign: 'center',
                              p: 2,
                              borderRadius: 2,
                              background: 'rgba(255,255,255,0.15)'
                            }}>
                              <ContentPaste sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                              <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                                {approvalContents.filter(c => c.status === 'pending' || !c.status).length}
                              </Typography>
                              <Typography variant="h6" sx={{ opacity: 0.9, mb: 1 }}>
                                Content Creator
                              </Typography>
                              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                                Pending Review
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6}>
                            <Box sx={{ 
                              textAlign: 'center',
                              p: 2,
                              borderRadius: 2,
                              background: 'rgba(255,255,255,0.15)'
                            }}>
                              <Brush sx={{ fontSize: 32, mb: 1, opacity: 0.9 }} />
                              <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                                3
                              </Typography>
                              <Typography variant="h6" sx={{ opacity: 0.9, mb: 1 }}>
                                Graphics Designer
                              </Typography>
                              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                                Pending Review
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            Total: {approvalContents.filter(c => c.status === 'pending' || !c.status).length} items awaiting approval
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>

                {/* Performance Chart */}
                <Grid item xs={12} md={4}>
                  <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
                      color: 'white',
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(123, 31, 162, 0.3)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                          Weekly Performance
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                            const values = [85, 92, 78, 95, 88, 76, 90]
                            return (
                              <Box key={day} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="body2" sx={{ minWidth: 30, opacity: 0.8 }}>
                                  {day}
                                </Typography>
                                <Box sx={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4 }}>
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${values[index]}%` }}
                                    transition={{ duration: 1, delay: index * 0.1 }}
                                    style={{
                                      height: '100%',
                                      background: 'rgba(255,255,255,0.8)',
                                      borderRadius: 4
                                    }}
                                  />
                                </Box>
                                <Typography variant="body2" sx={{ minWidth: 30, opacity: 0.8 }}>
                                  {values[index]}%
                                </Typography>
                              </Box>
                            )
                          })}
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              </Grid>
            </motion.div>
          )}
          
          {activeTab === 'content-creator-task' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 4, minHeight: '400px' }}>
                <Typography variant="h5" color="#c2185b" gutterBottom>
                  Assign Content Creator Task
                </Typography>
                <Grid container spacing={3} sx={{ mt: 2 }}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Objectives"
                      multiline
                      rows={3}
                      variant="outlined"
                      placeholder="Describe the main objectives and goals for this content..."
                      value={taskFormData.objectives}
                      onChange={(e) => handleTaskFormChange('objectives', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Target Audience"
                      multiline
                      rows={2}
                      variant="outlined"
                      placeholder="Describe the target audience for this content..."
                      value={taskFormData.targetAudience}
                      onChange={(e) => handleTaskFormChange('targetAudience', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Gender</InputLabel>
                      <Select 
                        label="Gender"
                        value={taskFormData.gender}
                        onChange={(e) => handleTaskFormChange('gender', e.target.value)}
                      >
                        <MenuItem value="male">Male</MenuItem>
                        <MenuItem value="female">Female</MenuItem>
                        <MenuItem value="both">Both</MenuItem>
                        <MenuItem value="other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ px: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Age Range: {ageRange[0]} - {ageRange[1]} years
                      </Typography>
                      <Typography variant="body2" color="#c2185b" sx={{ fontWeight: 600, mb: 1 }}>
                        Target Group: {getAgeGroupLabel(ageRange[0], ageRange[1])}
                      </Typography>
                      <Slider
                        value={ageRange}
                        onChange={handleAgeRangeChange}
                        valueLabelDisplay="auto"
                        min={1}
                        max={80}
                        sx={{
                          color: '#c2185b',
                          '& .MuiSlider-thumb': {
                            backgroundColor: '#c2185b',
                          },
                          '& .MuiSlider-track': {
                            backgroundColor: '#c2185b',
                          },
                          '& .MuiSlider-rail': {
                            backgroundColor: 'rgba(194, 24, 91, 0.2)',
                          }
                        }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Posting Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                      value={taskFormData.postingDate}
                      onChange={(e) => handleTaskFormChange('postingDate', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Assign To</InputLabel>
                      <Select 
                        label="Assign To"
                        value={taskFormData.assignedTo}
                        onChange={(e) => handleTaskFormChange('assignedTo', e.target.value)}
                      >
                        {contentCreators.map((username) => (
                          <MenuItem key={username} value={username}>
                            {username}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Button 
                      variant="contained"
                      onClick={handleSubmitContentTask}
                      disabled={taskLoading}
                      sx={{ 
                        bgcolor: '#c2185b', 
                        '&:hover': { bgcolor: '#ad1457' },
                        borderRadius: 2,
                        px: 4,
                        py: 1.5
                      }}
                    >
                      {taskLoading ? <CircularProgress size={20} color="inherit" /> : 'Assign Content Task'}
                    </Button>
                  </Grid>
                </Grid>
              </Card>
            </motion.div>
          )}
          
          {activeTab === 'graphics-designer-task' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 4, minHeight: '400px' }}>
                <Typography variant="h5" color="#c2185b" gutterBottom>
                  Assign Graphics Designer Task
                </Typography>
                <Grid container spacing={3} sx={{ mt: 2 }}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Task Title"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Task Description"
                      multiline
                      rows={4}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Assign To</InputLabel>
                      <Select label="Assign To">
                        <MenuItem value="user1">John Doe</MenuItem>
                        <MenuItem value="user2">Jane Smith</MenuItem>
                        <MenuItem value="user3">Mike Johnson</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Due Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select label="Priority">
                        <MenuItem value="low">Low</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="urgent">Urgent</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Button 
                      variant="contained"
                      sx={{ 
                        bgcolor: '#c2185b', 
                        '&:hover': { bgcolor: '#ad1457' },
                        borderRadius: 2,
                        px: 4,
                        py: 1.5
                      }}
                    >
                      Assign Graphics Task
                    </Button>
                  </Grid>
                </Grid>
              </Card>
            </motion.div>
          )}
          
          {activeTab === 'calendar' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ height: 'calc(100vh - 200px)' }}
            >
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Calendar Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, p: 2, bgcolor: 'white', borderRadius: 2, boxShadow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Button
                      startIcon={<ChevronLeft />}
                      onClick={() => navigateYear('prev')}
                      sx={{ color: '#c2185b' }}
                    >
                      {currentDate.getFullYear() - 1}
                    </Button>
                    <Typography variant="h4" color="#c2185b" sx={{ fontWeight: 'bold', minWidth: 100, textAlign: 'center' }}>
                      {currentDate.getFullYear()}
                    </Typography>
                    <Button
                      endIcon={<ChevronRight />}
                      onClick={() => navigateYear('next')}
                      sx={{ color: '#c2185b' }}
                    >
                      {currentDate.getFullYear() + 1}
                    </Button>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Button
                      startIcon={<ChevronLeft />}
                      onClick={() => navigateMonth('prev')}
                      sx={{ color: '#c2185b' }}
                    >
                      Prev
                    </Button>
                    <Typography variant="h5" color="#c2185b" sx={{ minWidth: 120, textAlign: 'center' }}>
                      {currentDate.toLocaleDateString('en-US', { month: 'long' })}
                    </Typography>
                    <Button
                      endIcon={<ChevronRight />}
                      onClick={() => navigateMonth('next')}
                      sx={{ color: '#c2185b' }}
                    >
                      Next
                    </Button>
                  </Box>
                  
                  <Button
                    startIcon={<Today />}
                    onClick={() => setCurrentDate(new Date())}
                    variant="outlined"
                    sx={{ color: '#c2185b', borderColor: '#c2185b' }}
                  >
                    Today
                  </Button>
                </Box>

                {/* Full Calendar Grid */}
                <Box sx={{ flex: 1, border: '2px solid #e0e0e0', borderRadius: 2, overflow: 'hidden', bgcolor: 'white' }}>
                  {/* Days of Week Header */}
                  <Box sx={{ display: 'flex', bgcolor: '#c2185b', color: 'white' }}>
                    {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                      <Box key={day} sx={{ flex: 1, p: 2, textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.2)' }}>
                        <Typography variant="h6" fontWeight="bold">
                          {day}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  
                  {/* Calendar Days Grid - Fixed 6 weeks */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100% - 60px)' }}>
                    {Array.from({ length: 6 }, (_, weekIndex) => (
                      <Box key={weekIndex} sx={{ display: 'flex', flex: 1 }}>
                        {Array.from({ length: 7 }, (_, dayIndex) => {
                          const cellIndex = weekIndex * 7 + dayIndex
                          const allDays = getDaysInMonth(currentDate)
                          const day = allDays[cellIndex]
                          
                          const dateKey = day ? `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null
                          const dayTasks = dateKey ? getTasksForDate(dateKey) : []
                          const hasContent = dayTasks.length > 0
                          const isToday = day === new Date().getDate() && 
                                         currentDate.getMonth() === new Date().getMonth() && 
                                         currentDate.getFullYear() === new Date().getFullYear()
                          
                          return (
                            <Box 
                              key={`${weekIndex}-${dayIndex}`}
                              sx={{ 
                                flex: 1,
                                border: '1px solid #e0e0e0', 
                                p: 2,
                                bgcolor: day ? (isToday ? 'rgba(194, 24, 91, 0.05)' : 'white') : '#fafafa',
                                '&:hover': day ? { bgcolor: isToday ? 'rgba(194, 24, 91, 0.1)' : '#f8f9fa' } : {},
                                cursor: day ? 'pointer' : 'default',
                                display: 'flex',
                                flexDirection: 'column'
                              }}
                            >
                              {day && (
                                <>
                                  <Typography 
                                    variant="h6" 
                                    sx={{ 
                                      fontWeight: isToday ? 'bold' : 'normal',
                                      color: isToday ? '#c2185b' : 'text.primary',
                                      mb: 1
                                    }}
                                  >
                                    {day}
                                  </Typography>
                                  {hasContent && (
                                    <Box sx={{ flex: 1, mt: 1 }}>
                                      {dayTasks.map((task, idx) => (
                                        <Box
                                          key={idx}
                                          onClick={() => handleTaskClick(task)}
                                          sx={{
                                            p: 0.5,
                                            mb: 0.5,
                                            borderRadius: 1,
                                            bgcolor: 'rgba(194, 24, 91, 0.9)',
                                            color: 'white',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            cursor: 'pointer',
                                            '&:hover': {
                                              bgcolor: '#ad1457'
                                            }
                                          }}
                                          title={`Click for details`}
                                        >
                                          <Box sx={{ fontWeight: 'bold', fontSize: '0.65rem' }}>Task: {task.assignedTo}</Box>
                                          <Box sx={{ fontSize: '0.6rem', opacity: 0.9 }}>
                                            {task.objectives?.substring(0, 30)}{task.objectives?.length > 30 ? '...' : ''}
                                          </Box>
                                        </Box>
                                      ))}
                                    </Box>
                                  )}
                                </>
                              )}
                            </Box>
                          )
                        })}
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            </motion.div>
          )}
          
          {activeTab === 'approval' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {approvalContents.length === 0 ? (
                <Card sx={{ p: 4, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Typography variant="h5" color="#c2185b" gutterBottom>
                    No Content for Approval
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    No content has been submitted for approval yet.
                  </Typography>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {approvalContents.map((content, index) => (
                    <Grid item xs={12} md={6} lg={4} key={content.id}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <Card 
                          onClick={() => handleContentClick(content)}
                          sx={{ 
                            cursor: 'pointer',
                            border: '1px solid rgba(194, 24, 91, 0.2)',
                            borderRadius: 3,
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: '0 8px 24px rgba(194, 24, 91, 0.2)'
                            },
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                              <Typography variant="subtitle2" color="#c2185b" gutterBottom>
                                Content #{content.id?.slice(-6)}
                              </Typography>
                              <Chip 
                                label={content.status || 'pending'}
                                size="small"
                                sx={{
                                  bgcolor: content.status === 'approved' ? '#4caf50' : 
                                          content.status === 'rejected' ? '#f44336' : '#ff9800',
                                  color: 'white',
                                  fontWeight: 'bold'
                                }}
                              />
                            </Box>
                            <Typography variant="h6" sx={{ 
                              fontWeight: 'bold',
                              lineHeight: 1.3,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              mb: 1
                            }}>
                              {content.headline}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              By: {content.createdBy}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Submitted: {new Date(content.submittedAt).toLocaleDateString()}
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
          
          {activeTab !== 'dashboard' && activeTab !== 'content-creator-task' && activeTab !== 'graphics-designer-task' && activeTab !== 'calendar' && activeTab !== 'approval' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 4, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h5" color="#c2185b" gutterBottom>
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
        bgcolor: '#c2185b', 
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
        <DialogTitle sx={{ bgcolor: '#c2185b', color: 'white' }}>
          Task Details
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {selectedTask && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Assigned To:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.assignedTo}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Gender:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.gender}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Objectives:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.objectives}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Target Audience:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>{selectedTask.targetAudience}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Age Range:</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedTask.ageRange?.[0]} - {selectedTask.ageRange?.[1]} years
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Posting Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={editingPostingDate}
                  onChange={(e) => setEditingPostingDate(e.target.value)}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTaskModalOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleUpdatePostingDate}
            disabled={updateLoading}
            variant="contained"
            sx={{ bgcolor: '#c2185b', '&:hover': { bgcolor: '#ad1457' } }}
          >
            {updateLoading ? <CircularProgress size={20} color="inherit" /> : 'Update Date'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Content Approval Modal */}
      <Dialog open={contentModalOpen} onClose={() => setContentModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#c2185b', color: 'white' }}>
          Content Approval - #{selectedContent?.id?.slice(-6)}
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {selectedContent && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" color="#c2185b" gutterBottom>
                    Headline
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'rgba(194, 24, 91, 0.05)' }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {selectedContent.headline}
                    </Typography>
                  </Paper>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" color="#c2185b" gutterBottom>
                    Caption
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'rgba(194, 24, 91, 0.05)' }}>
                    <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                      {selectedContent.caption}
                    </Typography>
                  </Paper>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" color="#c2185b" gutterBottom>
                    Hashtags
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'rgba(194, 24, 91, 0.05)' }}>
                    <Typography variant="body1" sx={{ color: '#c2185b', fontWeight: 500 }}>
                      {selectedContent.hashtags}
                    </Typography>
                  </Paper>
                </Box>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Created By:</Typography>
                <Typography variant="body1">{selectedContent.createdBy}</Typography>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Submitted At:</Typography>
                <Typography variant="body1">{new Date(selectedContent.submittedAt).toLocaleString()}</Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setContentModalOpen(false)}>Close</Button>
          <Button 
            variant="outlined"
            sx={{ color: '#f44336', borderColor: '#f44336' }}
          >
            Reject
          </Button>
          <Button 
            variant="contained"
            sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#45a049' } }}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  )
}