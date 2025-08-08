'use client'
import { Box, Card, CardContent, Typography, Grid, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Avatar, Button, CircularProgress, Paper, Chip, Fade, Zoom, Dialog, DialogTitle, DialogContent, DialogActions, Divider } from '@mui/material'
import { Dashboard, People, Settings, Analytics, ContentPaste, ExitToApp, CheckCircle, ManageAccounts, Insights, Article, TrendingUp, Group, HealthAndSafety, LocationOn, Email, Badge, Star, Close, Phone, CalendarToday, Work } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [approvals, setApprovals] = useState<any>({})
  const [approvalsLoading, setApprovalsLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    pendingApprovals: 0,
    systemHealth: 0
  })
  const [managedAccounts, setManagedAccounts] = useState<any>({})
  const [managedLoading, setManagedLoading] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const data = await response.json()
          if (data.authenticated && data.user.role === 'Admin') {
            setAuthenticated(true)
            setUserData(data.user)
          } else {
            window.location.href = '/'
          }
        } else {
          window.location.href = '/'
        }
      } catch (error) {
        window.location.href = '/'
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('/api/admin/dashboard')
      if (response.ok) {
        const data = await response.json()
        setDashboardStats(data.data)
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    }
  }

  const fetchManagedAccounts = async () => {
    setManagedLoading(true)
    try {
      const response = await fetch('/api/admin/manage')
      if (response.ok) {
        const data = await response.json()
        setManagedAccounts(data.data)
      }
    } catch (error) {
      console.error('Error fetching managed accounts:', error)
    } finally {
      setManagedLoading(false)
    }
  }

  useEffect(() => {
    if (authenticated) {
      fetchDashboardStats()
    }
  }, [authenticated])

  useEffect(() => {
    if (activeTab === 'manage') {
      fetchManagedAccounts()
    }
  }, [activeTab])

  useEffect(() => {
    if (activeTab === 'approval') {
      setApprovalsLoading(true)
      const eventSource = new EventSource('/api/admin/approvals/stream')
      
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data)
        setApprovals(data)
        setApprovalsLoading(false)
        // Update pending approvals count
        const totalPending = Object.values(data).reduce((sum: number, users: any) => sum + users.length, 0)
        setDashboardStats(prev => ({ ...prev, pendingApprovals: totalPending }))
      }
      
      eventSource.onerror = () => {
        console.error('SSE connection error')
        setApprovalsLoading(false)
      }
      
      return () => {
        eventSource.close()
      }
    }
  }, [activeTab])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/'
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Dashboard },
    { id: 'approval', label: 'Approval of Accounts', icon: CheckCircle },
    { id: 'manage', label: 'Manage Accounts', icon: ManageAccounts },
    { id: 'insights', label: 'Insights', icon: Insights },
    { id: 'content', label: 'Posted Contents', icon: Article }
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
      <AppBar position="static" sx={{ bgcolor: '#d32f2f', zIndex: 1201 }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" color="white">
            Content Management System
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
              <Avatar sx={{ bgcolor: '#d32f2f', width: 48, height: 48 }}>
                {userData?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" color="text.primary">
                  {userData?.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {userData?.role}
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
                    bgcolor: activeTab === item.id ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: activeTab === item.id ? 'rgba(211, 47, 47, 0.15)' : 'rgba(0, 0, 0, 0.04)'
                    }
                  }}
                >
                  <ListItemIcon>
                    <IconComponent sx={{ color: activeTab === item.id ? '#d32f2f' : 'text.secondary' }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label}
                    primaryTypographyProps={{
                      color: activeTab === item.id ? '#d32f2f' : 'text.primary',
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
          <Typography variant="h4" gutterBottom color="#d32f2f">
            {menuItems.find(item => item.id === activeTab)?.label}
          </Typography>
          
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '140px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                      boxShadow: '0 4px 20px rgba(211, 47, 47, 0.1)',
                      border: '1px solid rgba(211, 47, 47, 0.1)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <Box sx={{ 
                        position: 'absolute', 
                        top: -20, 
                        right: -20, 
                        width: 80, 
                        height: 80, 
                        borderRadius: '50%', 
                        background: 'rgba(211, 47, 47, 0.1)' 
                      }} />
                      <CardContent sx={{ textAlign: 'center', zIndex: 1 }}>
                        <motion.div
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                        >
                          <Group sx={{ fontSize: 40, color: '#d32f2f', mb: 1 }} />
                        </motion.div>
                        <Typography variant="h4" color="#d32f2f" fontWeight="bold">
                          {dashboardStats.totalUsers}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Users
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
                
                <Grid item xs={12} sm={6} md={4}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '140px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                      boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)',
                      border: '1px solid rgba(255, 152, 0, 0.1)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <Box sx={{ 
                        position: 'absolute', 
                        top: -20, 
                        right: -20, 
                        width: 80, 
                        height: 80, 
                        borderRadius: '50%', 
                        background: 'rgba(255, 152, 0, 0.1)' 
                      }} />
                      <CardContent sx={{ textAlign: 'center', zIndex: 1 }}>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <CheckCircle sx={{ fontSize: 40, color: '#ff9800', mb: 1 }} />
                        </motion.div>
                        <Typography variant="h4" color="#ff9800" fontWeight="bold">
                          {dashboardStats.pendingApprovals}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Pending Approvals
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
                
                <Grid item xs={12} sm={6} md={4}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card sx={{ 
                      height: '140px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                      boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
                      border: '1px solid rgba(76, 175, 80, 0.1)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <Box sx={{ 
                        position: 'absolute', 
                        top: -20, 
                        right: -20, 
                        width: 80, 
                        height: 80, 
                        borderRadius: '50%', 
                        background: 'rgba(76, 175, 80, 0.1)' 
                      }} />
                      <CardContent sx={{ textAlign: 'center', zIndex: 1 }}>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        >
                          <HealthAndSafety sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                        </motion.div>
                        <Typography variant="h4" color="#4caf50" fontWeight="bold">
                          {dashboardStats.systemHealth}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          System Health
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              </Grid>
            </motion.div>
          )}
          
          {activeTab === 'approval' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {approvalsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <CircularProgress />
                  </motion.div>
                </Box>
              ) : (
                Object.keys(approvals).length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <CheckCircle sx={{ fontSize: 80, color: '#4caf50', mb: 2 }} />
                      </motion.div>
                      <Typography variant="h6" color="text.secondary">
                        No pending approvals found.
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        All caught up! 🎉
                      </Typography>
                    </Box>
                  </motion.div>
                ) : (
                  <AnimatePresence>
                    {Object.entries(approvals).map(([role, users]: [string, any], roleIndex) => (
                      <motion.div
                        key={role}
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: roleIndex * 0.1 }}
                      >
                        <Box sx={{ mb: 4 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <motion.div
                              animate={{ rotate: [0, 5, -5, 0] }}
                              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                            >
                              <Badge sx={{ fontSize: 28, color: '#d32f2f' }} />
                            </motion.div>
                            <Typography variant="h5" color="#d32f2f" fontWeight="600">
                              {role}
                            </Typography>
                            <Chip 
                              label={users.length} 
                              size="small" 
                              sx={{ 
                                bgcolor: '#d32f2f', 
                                color: 'white',
                                fontWeight: 'bold'
                              }} 
                            />
                          </Box>
                          <Grid container spacing={2}>
                            {users.map((user: any, userIndex: number) => (
                              <Grid item xs={12} sm={6} md={3} key={user.username}>
                                <motion.div
                                  initial={{ opacity: 0, y: 50 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.5, delay: userIndex * 0.1 }}
                                  whileHover={{ scale: 1.02, y: -2 }}
                                >
                                  <Card 
                                    onClick={() => {
                                      setSelectedUser(user)
                                      setDialogOpen(true)
                                    }}
                                    sx={{ 
                                      p: 2,
                                      height: '120px',
                                      background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                                      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                      border: '1px solid rgba(211, 47, 47, 0.2)',
                                      borderRadius: 2,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 2,
                                      '&:hover': {
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                        borderColor: '#d32f2f'
                                      }
                                    }}>
                                    <Avatar sx={{ 
                                      bgcolor: '#d32f2f', 
                                      width: 40, 
                                      height: 40,
                                      fontSize: '1rem',
                                      fontWeight: 'bold'
                                    }}>
                                      {user.firstName?.charAt(0) || user.username?.charAt(0)}
                                    </Avatar>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                      <Typography variant="subtitle2" fontWeight="600" noWrap>
                                        {user.firstName} {user.lastName}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary" noWrap>
                                        @{user.username}
                                      </Typography>
                                      <Box sx={{ mt: 0.5 }}>
                                        <Chip 
                                          label="Pending" 
                                          size="small" 
                                          sx={{ 
                                            bgcolor: 'rgba(255, 152, 0, 0.1)', 
                                            color: '#ff9800',
                                            fontWeight: '500',
                                            fontSize: '0.7rem',
                                            height: '20px'
                                          }} 
                                        />
                                      </Box>
                                    </Box>
                                  </Card>
                                </motion.div>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )
              )}
            </motion.div>
          )}
          
          {activeTab === 'manage' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {managedLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  <CircularProgress />
                </Box>
              ) : (
                Object.keys(managedAccounts).length === 0 ? (
                  <Typography variant="body1" color="text.secondary">
                    No approved accounts found.
                  </Typography>
                ) : (
                  Object.entries(managedAccounts).map(([role, users]: [string, any]) => (
                    users.length > 0 && (
                      <Box key={role} sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                          <Badge sx={{ fontSize: 28, color: '#d32f2f' }} />
                          <Typography variant="h5" color="#d32f2f" fontWeight="600">
                            {role}
                          </Typography>
                          <Chip 
                            label={users.length} 
                            size="small" 
                            sx={{ 
                              bgcolor: '#4caf50', 
                              color: 'white',
                              fontWeight: 'bold'
                            }} 
                          />
                        </Box>
                        <Grid container spacing={2}>
                          {users.map((user: any) => (
                            <Grid item xs={12} sm={6} md={3} key={user.username}>
                              <motion.div
                                whileHover={{ scale: 1.02, y: -2 }}
                                transition={{ type: "spring", stiffness: 300 }}
                              >
                                <Card 
                                  onClick={() => {
                                    setSelectedUser(user)
                                    setDialogOpen(true)
                                  }}
                                  sx={{ 
                                    p: 2,
                                    height: '120px',
                                    background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                    border: '1px solid rgba(76, 175, 80, 0.2)',
                                    borderRadius: 2,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    '&:hover': {
                                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                      borderColor: '#4caf50'
                                    }
                                  }}>
                                  <Avatar sx={{ 
                                    bgcolor: '#4caf50', 
                                    width: 40, 
                                    height: 40,
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                  }}>
                                    {user.firstName?.charAt(0) || user.username?.charAt(0)}
                                  </Avatar>
                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography variant="subtitle2" fontWeight="600" noWrap>
                                      {user.firstName} {user.lastName}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" noWrap>
                                      @{user.username}
                                    </Typography>
                                    <Box sx={{ mt: 0.5 }}>
                                      <Chip 
                                        label="Active" 
                                        size="small" 
                                        sx={{ 
                                          bgcolor: 'rgba(76, 175, 80, 0.1)', 
                                          color: '#4caf50',
                                          fontWeight: '500',
                                          fontSize: '0.7rem',
                                          height: '20px'
                                        }} 
                                      />
                                    </Box>
                                  </Box>
                                </Card>
                              </motion.div>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )
                  ))
                )
              )}
            </motion.div>
          )}
          
          {activeTab !== 'dashboard' && activeTab !== 'approval' && activeTab !== 'manage' && (
            <Typography variant="body1" color="text.secondary">
              {menuItems.find(item => item.id === activeTab)?.label} content will be implemented here.
            </Typography>
          )}
        </Box>
      </Box>

      {/* Footer */}
      <Box sx={{ 
        bgcolor: '#d32f2f', 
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

      {/* User Details Modal */}
      <Dialog 
        open={dialogOpen} 
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)'
          }
        }}
      >
        {selectedUser && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ 
                    bgcolor: '#d32f2f', 
                    width: 60, 
                    height: 60,
                    fontSize: '1.5rem',
                    fontWeight: 'bold'
                  }}>
                    {selectedUser.firstName?.charAt(0) || selectedUser.username?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="600">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      @{selectedUser.username}
                    </Typography>
                  </Box>
                </Box>
                <Button 
                  onClick={() => setDialogOpen(false)}
                  sx={{ minWidth: 'auto', p: 1 }}
                >
                  <Close />
                </Button>
              </Box>
            </DialogTitle>
            
            <DialogContent sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Email sx={{ color: '#666' }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Email Address
                      </Typography>
                      <Typography variant="body1" fontWeight="500">
                        {selectedUser.email}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <LocationOn sx={{ color: '#666' }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Location
                      </Typography>
                      <Typography variant="body1" fontWeight="500">
                        {selectedUser.address}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedUser.city}, {selectedUser.country} {selectedUser.zipCode}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Work sx={{ color: '#666' }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Applied Role
                      </Typography>
                      <Chip 
                        label={selectedUser.role} 
                        sx={{ 
                          bgcolor: '#d32f2f', 
                          color: 'white',
                          fontWeight: '600',
                          mt: 0.5
                        }} 
                      />
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CalendarToday sx={{ color: '#666' }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Registration Date
                      </Typography>
                      <Typography variant="body1" fontWeight="500">
                        {selectedUser.timestamp ? new Date(selectedUser.timestamp).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions sx={{ p: 3, pt: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
                {activeTab === 'approval' ? (
                  <>
                    <Button 
                      variant="contained" 
                      startIcon={<CheckCircle />}
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/admin/approve', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username: selectedUser.username, action: 'approve' })
                          })
                          if (response.ok) {
                            setDialogOpen(false)
                          }
                        } catch (error) {
                          console.error('Approval error:', error)
                        }
                      }}
                      sx={{ 
                        flex: 1,
                        bgcolor: '#4caf50', 
                        '&:hover': { bgcolor: '#45a049' },
                        borderRadius: 2,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: '600'
                      }}
                    >
                      Approve Application
                    </Button>
                    <Button 
                      variant="outlined" 
                      color="error"
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/admin/approve', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username: selectedUser.username, action: 'reject' })
                          })
                          if (response.ok) {
                            setDialogOpen(false)
                          }
                        } catch (error) {
                          console.error('Rejection error:', error)
                        }
                      }}
                      sx={{
                        flex: 1,
                        borderRadius: 2,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: '600'
                      }}
                    >
                      Reject Application
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="contained" 
                      sx={{ 
                        flex: 1,
                        bgcolor: '#ff9800', 
                        '&:hover': { bgcolor: '#f57c00' },
                        borderRadius: 2,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: '600'
                      }}
                    >
                      Change Role
                    </Button>
                    <Button 
                      variant="outlined" 
                      color="error"
                      sx={{
                        flex: 1,
                        borderRadius: 2,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: '600'
                      }}
                    >
                      Delete Account
                    </Button>
                  </>
                )}
              </Box>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  )
}