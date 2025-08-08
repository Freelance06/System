'use client'
import { useState } from 'react'
import { Box, Card, CardContent, Typography, Button, Grid, List, ListItem, ListItemIcon, ListItemText, Chip, Paper, AppBar, Toolbar, Avatar, Dialog, DialogTitle, DialogContent, DialogActions, Divider } from '@mui/material'
import { Dashboard, People, Campaign, Brush, Settings, Analytics, ContentPaste, Schedule, ExitToApp, CheckCircle, ManageAccounts, Insights, Article, Close, Email, LocationOn, Work, CalendarToday } from '@mui/icons-material'
import { motion } from 'framer-motion'

const roles = [
  {
    name: 'Admin',
    color: '#d32f2f',
    features: ['User Management', 'System Settings', 'Analytics', 'Content Approval', 'Role Management'],
    menuItems: [
      { label: 'Dashboard', icon: Dashboard },
      { label: 'Approval of Accounts', icon: CheckCircle },
      { label: 'Manage Accounts', icon: ManageAccounts },
      { label: 'Insights', icon: Insights },
      { label: 'Posted Contents', icon: Article }
    ],
    stats: [
      { label: 'Total Users', value: '1,234', icon: People },
      { label: 'Pending Approvals', value: '12', icon: CheckCircle },
      { label: 'System Health', value: '98%', icon: Analytics }
    ]
  },
  {
    name: 'Marketing Lead',
    color: '#c2185b',
    features: ['Campaign Management', 'Analytics', 'Team Oversight', 'Content Strategy', 'Budget Planning'],
    menuItems: [
      { label: 'Dashboard', icon: Dashboard },
      { label: 'Campaigns', icon: Campaign },
      { label: 'Analytics', icon: Analytics },
      { label: 'Team', icon: People },
      { label: 'Content Strategy', icon: ContentPaste }
    ],
    stats: [
      { label: 'Active Campaigns', value: '8', icon: Campaign },
      { label: 'Conversion Rate', value: '3.2%', icon: Analytics },
      { label: 'Team Members', value: '15', icon: People }
    ]
  },
  {
    name: 'Content Creator',
    color: '#7b1fa2',
    features: ['Content Creation', 'Publishing', 'Scheduling', 'Performance Tracking', 'Collaboration'],
    menuItems: [
      { label: 'Dashboard', icon: Dashboard },
      { label: 'Create Content', icon: ContentPaste },
      { label: 'Published', icon: Article },
      { label: 'Scheduled', icon: Schedule },
      { label: 'Analytics', icon: Analytics }
    ],
    stats: [
      { label: 'Published Posts', value: '45', icon: Article },
      { label: 'Engagement Rate', value: '4.8%', icon: Analytics },
      { label: 'Scheduled Content', value: '12', icon: Schedule }
    ]
  },
  {
    name: 'Graphics Designer',
    color: '#512da8',
    features: ['Design Tools', 'Asset Library', 'Brand Guidelines', 'Project Management', 'Client Feedback'],
    menuItems: [
      { label: 'Dashboard', icon: Dashboard },
      { label: 'Design Tools', icon: Brush },
      { label: 'Asset Library', icon: ContentPaste },
      { label: 'Projects', icon: Settings },
      { label: 'Analytics', icon: Analytics }
    ],
    stats: [
      { label: 'Active Projects', value: '6', icon: Settings },
      { label: 'Assets Created', value: '128', icon: ContentPaste },
      { label: 'Client Reviews', value: '3', icon: People }
    ]
  }
]

export default function PreviewPage() {
  const [selectedRole, setSelectedRole] = useState(roles[0])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  
  const handleRoleChange = (role: typeof roles[0]) => {
    setSelectedRole(role)
    setActiveTab('dashboard')
  }

  const renderHeader = () => (
    <AppBar position="static" sx={{ bgcolor: selectedRole.color }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography variant="h6" color="white">
          Content Management System - {selectedRole.name}
        </Typography>
        <Button 
          startIcon={<ExitToApp />}
          sx={{ color: 'white' }}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  )

  const renderSidebar = () => (
    <Paper sx={{ 
      width: 280, 
      bgcolor: 'background.paper',
      borderRight: 1,
      borderColor: 'divider',
      display: 'flex',
      flexDirection: 'column',
      height: '500px'
    }}>
      {/* Profile Section */}
      <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Avatar sx={{ bgcolor: selectedRole.color, width: 48, height: 48 }}>
            {selectedRole.name.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h6" color="text.primary">
              {selectedRole.name} User
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedRole.name}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ flex: 1, py: 1 }}>
        {selectedRole.menuItems.map((item, index) => {
          const IconComponent = item.icon
          const tabId = item.label.toLowerCase().replace(/\s+/g, '')
          const isActive = activeTab === tabId
          return (
            <ListItem 
              key={index}
              component="div"
              onClick={() => setActiveTab(tabId)}
              sx={{
                mx: 1,
                borderRadius: 1,
                cursor: 'pointer',
                bgcolor: isActive ? `rgba(${selectedRole.color.slice(1).match(/.{2}/g)?.map(hex => parseInt(hex, 16)).join(', ')}, 0.1)` : 'transparent',
                '&:hover': {
                  bgcolor: isActive ? `rgba(${selectedRole.color.slice(1).match(/.{2}/g)?.map(hex => parseInt(hex, 16)).join(', ')}, 0.15)` : 'rgba(0, 0, 0, 0.04)'
                }
              }}
            >
              <ListItemIcon>
                <IconComponent sx={{ color: isActive ? selectedRole.color : 'text.secondary' }} />
              </ListItemIcon>
              <ListItemText 
                primary={item.label}
                primaryTypographyProps={{
                  color: isActive ? selectedRole.color : 'text.primary',
                  fontWeight: isActive ? 600 : 400
                }}
              />
            </ListItem>
          )
        })}
      </List>
    </Paper>
  )

  const getMockData = () => {
    const mockData = {
      admin: {
        approvalofaccounts: [
          { name: 'John Smith', email: 'john@example.com', role: 'Content Creator', date: '2024-01-15' },
          { name: 'Sarah Johnson', email: 'sarah@example.com', role: 'Marketing Lead', date: '2024-01-14' },
          { name: 'Mike Wilson', email: 'mike@example.com', role: 'Graphics Designer', date: '2024-01-13' }
        ],
        manageaccounts: [
          { name: 'Alice Brown', email: 'alice@example.com', role: 'Content Creator', status: 'Active', posts: 45 },
          { name: 'Bob Davis', email: 'bob@example.com', role: 'Marketing Lead', status: 'Active', campaigns: 8 },
          { name: 'Carol White', email: 'carol@example.com', role: 'Graphics Designer', status: 'Active', designs: 23 }
        ],
        insights: [
          { metric: 'User Growth', value: '+12%', period: 'This Month' },
          { metric: 'Content Engagement', value: '4.8%', period: 'Average' },
          { metric: 'System Uptime', value: '99.9%', period: 'Last 30 Days' }
        ],
        postedcontents: [
          { title: 'New Product Launch', author: 'Alice Brown', date: '2024-01-15', views: 1250 },
          { title: 'Marketing Campaign Results', author: 'Bob Davis', date: '2024-01-14', views: 890 },
          { title: 'Design Guidelines Update', author: 'Carol White', date: '2024-01-13', views: 567 }
        ]
      },
      marketinglead: {
        campaigns: [
          { name: 'Summer Sale 2024', status: 'Active', budget: '$5,000', conversion: '3.2%' },
          { name: 'Brand Awareness', status: 'Planning', budget: '$8,000', conversion: '2.8%' },
          { name: 'Product Launch', status: 'Completed', budget: '$12,000', conversion: '4.1%' }
        ],
        analytics: [
          { metric: 'Click-through Rate', value: '3.2%', change: '+0.5%' },
          { metric: 'Conversion Rate', value: '2.8%', change: '+0.3%' },
          { metric: 'Cost per Acquisition', value: '$45', change: '-$5' }
        ],
        team: [
          { name: 'Emma Wilson', role: 'Content Creator', performance: 'Excellent', projects: 12 },
          { name: 'James Lee', role: 'Graphics Designer', performance: 'Good', projects: 8 },
          { name: 'Lisa Chen', role: 'Content Creator', performance: 'Excellent', projects: 15 }
        ],
        contentstrategy: [
          { strategy: 'Social Media Focus', priority: 'High', timeline: 'Q1 2024' },
          { strategy: 'Video Content', priority: 'Medium', timeline: 'Q2 2024' },
          { strategy: 'Email Marketing', priority: 'High', timeline: 'Ongoing' }
        ]
      },
      contentcreator: {
        createcontent: [
          { type: 'Blog Post', status: 'Draft', deadline: '2024-01-20' },
          { type: 'Social Media', status: 'In Review', deadline: '2024-01-18' },
          { type: 'Newsletter', status: 'Published', deadline: '2024-01-15' }
        ],
        published: [
          { title: 'Top 10 Marketing Trends', date: '2024-01-15', views: 2340, likes: 156 },
          { title: 'Content Strategy Guide', date: '2024-01-12', views: 1890, likes: 203 },
          { title: 'Social Media Tips', date: '2024-01-10', views: 3120, likes: 287 }
        ],
        scheduled: [
          { title: 'Weekly Newsletter', scheduledFor: '2024-01-22', platform: 'Email' },
          { title: 'Product Spotlight', scheduledFor: '2024-01-25', platform: 'Social Media' },
          { title: 'Industry Update', scheduledFor: '2024-01-28', platform: 'Blog' }
        ],
        analytics: [
          { metric: 'Total Views', value: '12,450', change: '+8%' },
          { metric: 'Engagement Rate', value: '4.8%', change: '+1.2%' },
          { metric: 'Shares', value: '890', change: '+15%' }
        ]
      },
      graphicsdesigner: {
        designtools: [
          { tool: 'Adobe Photoshop', usage: 'Daily', projects: 15 },
          { tool: 'Figma', usage: 'Weekly', projects: 8 },
          { tool: 'Illustrator', usage: 'Daily', projects: 12 }
        ],
        assetlibrary: [
          { name: 'Brand Logos', count: 25, lastUpdated: '2024-01-15' },
          { name: 'Social Media Templates', count: 45, lastUpdated: '2024-01-12' },
          { name: 'Marketing Materials', count: 32, lastUpdated: '2024-01-10' }
        ],
        projects: [
          { name: 'Website Redesign', status: 'In Progress', deadline: '2024-02-01', progress: 75 },
          { name: 'Brand Guidelines', status: 'Review', deadline: '2024-01-25', progress: 90 },
          { name: 'Marketing Campaign', status: 'Completed', deadline: '2024-01-15', progress: 100 }
        ],
        analytics: [
          { metric: 'Assets Created', value: '128', change: '+12' },
          { metric: 'Projects Completed', value: '6', change: '+2' },
          { metric: 'Client Satisfaction', value: '4.9/5', change: '+0.1' }
        ]
      }
    }
    return mockData[selectedRole.name.toLowerCase().replace(/\s+/g, '') as keyof typeof mockData] || {}
  }

  const renderTabContent = () => {
    const mockData = getMockData()
    const tabData = mockData[activeTab as keyof typeof mockData] as any[]
    
    if (!tabData) return null

    // Special handling for approval-like tabs
    if (activeTab === 'approvalofaccounts' || activeTab === 'manageaccounts') {
      return (
        <Grid container spacing={2}>
          {tabData.map((item, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <Card 
                  onClick={() => {
                    setSelectedUser(item)
                    setDialogOpen(true)
                  }}
                  sx={{ 
                    p: 2,
                    height: '120px',
                    background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    border: `1px solid ${selectedRole.color}40`,
                    borderRadius: 2,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    '&:hover': {
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                      borderColor: selectedRole.color
                    }
                  }}>
                  <Avatar sx={{ 
                    bgcolor: selectedRole.color, 
                    width: 40, 
                    height: 40,
                    fontSize: '1rem',
                    fontWeight: 'bold'
                  }}>
                    {item.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight="600" noWrap>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {item.email}
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip 
                        label={item.status || item.role} 
                        size="small" 
                        sx={{ 
                          bgcolor: `${selectedRole.color}20`, 
                          color: selectedRole.color,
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
      )
    }

    // Regular content tabs
    return (
      <Grid container spacing={2}>
        {tabData.map((item, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card sx={{ 
                p: 2, 
                height: '120px',
                background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                boxShadow: `0 2px 10px ${selectedRole.color}15`,
                border: `1px solid ${selectedRole.color}15`,
                position: 'relative',
                overflow: 'hidden'
              }}>
                <Box sx={{ 
                  position: 'absolute', 
                  top: -10, 
                  right: -10, 
                  width: 40, 
                  height: 40, 
                  borderRadius: '50%', 
                  background: `${selectedRole.color}15` 
                }} />
                <CardContent sx={{ p: 1, position: 'relative', zIndex: 1 }}>
                  <Typography variant="h6" color={selectedRole.color} sx={{ fontSize: '0.9rem', mb: 1 }}>
                    {item.name || item.title || item.metric || item.tool || item.strategy || item.type || 'Item'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    {item.email || item.status || item.value || item.usage || item.priority || item.scheduledFor || 'Details'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mt: 0.5 }}>
                    {item.role || item.date || item.change || item.projects || item.timeline || item.platform || item.deadline || 'Info'}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    )
  }

  const renderContent = () => {
    const currentTab = selectedRole.menuItems.find(item => 
      item.label.toLowerCase().replace(/\s+/g, '') === activeTab
    )
    
    return (
      <Box sx={{ flex: 1, p: 3, bgcolor: 'background.default' }}>
        <Typography variant="h4" gutterBottom color={selectedRole.color}>
          {currentTab?.label || 'Dashboard'}
        </Typography>
        
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3}>
              {selectedRole.stats.map((stat, index) => {
                const IconComponent = stat.icon
                return (
                  <Grid item xs={12} sm={6} md={4} key={index}>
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
                        boxShadow: `0 4px 20px ${selectedRole.color}20`,
                        border: `1px solid ${selectedRole.color}20`,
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
                          background: `${selectedRole.color}20` 
                        }} />
                        <CardContent sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                          <IconComponent sx={{ fontSize: 40, color: selectedRole.color, mb: 1 }} />
                          <Typography variant="h4" color={selectedRole.color} fontWeight="bold">
                            {stat.value}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {stat.label}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                )
              })}
            </Grid>
          </motion.div>
        )}
        
        {activeTab !== 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {renderTabContent()}
          </motion.div>
        )}
      </Box>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Typography variant="h3" gutterBottom textAlign="center" color="primary" sx={{ p: 3 }}>
        Role-Based UI Preview
      </Typography>
      
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 4, px: 3 }}>
        {roles.map((role) => (
          <Button
            key={role.name}
            variant={selectedRole.name === role.name ? 'contained' : 'outlined'}
            onClick={() => {
              handleRoleChange(role)
              setActiveTab('dashboard')
            }}
            sx={{ 
              color: role.color,
              borderColor: role.color,
              '&.MuiButton-contained': {
                bgcolor: role.color,
                '&:hover': { bgcolor: role.color }
              }
            }}
          >
            {role.name}
          </Button>
        ))}
      </Box>

      <Box sx={{ mx: 3, mb: 3 }}>
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {renderHeader()}
          <Box sx={{ display: 'flex', height: '500px' }}>
            {renderSidebar()}
            {renderContent()}
          </Box>
        </Paper>
      </Box>

      <Box sx={{ mt: 4, textAlign: 'center', px: 3, pb: 3 }}>
        <Typography variant="h5" gutterBottom color={selectedRole.color}>
          {selectedRole.name} Features
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
          {selectedRole.features.map((feature, index) => (
            <Chip
              key={index}
              label={feature}
              sx={{ 
                bgcolor: selectedRole.color,
                color: 'white',
                '&:hover': { bgcolor: selectedRole.color }
              }}
            />
          ))}
        </Box>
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
                    bgcolor: selectedRole.color, 
                    width: 60, 
                    height: 60,
                    fontSize: '1.5rem',
                    fontWeight: 'bold'
                  }}>
                    {selectedUser.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="600">
                      {selectedUser.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedUser.email}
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
                    <Work sx={{ color: '#666' }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Role
                      </Typography>
                      <Chip 
                        label={selectedUser.role || selectedUser.status || 'User'} 
                        sx={{ 
                          bgcolor: selectedRole.color, 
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
                        Date
                      </Typography>
                      <Typography variant="body1" fontWeight="500">
                        {selectedUser.date || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions sx={{ p: 3, pt: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
                <Button 
                  variant="contained" 
                  sx={{ 
                    flex: 1,
                    bgcolor: selectedRole.color, 
                    '&:hover': { bgcolor: selectedRole.color },
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontWeight: '600'
                  }}
                >
                  Primary Action
                </Button>
                <Button 
                  variant="outlined" 
                  sx={{
                    flex: 1,
                    borderColor: selectedRole.color,
                    color: selectedRole.color,
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontWeight: '600'
                  }}
                >
                  Secondary Action
                </Button>
              </Box>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  )
}