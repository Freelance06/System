'use client'
import { Button, Box, Typography, Container, Paper } from '@mui/material'
import { LoginOutlined, PersonAddOutlined } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import LoginPage from '@/components/auth/LoginPage'
import RegisterPage from '@/components/auth/RegisterPage'
import RegisterModal from '@/components/auth/RegisterModal'

export default function Home() {
  const { setShowRegisterModal } = useAppStore()
  const [currentPage, setCurrentPage] = useState('home') // 'home', 'login', 'register'

  if (currentPage === 'login') {
    return <LoginPage onBack={() => setCurrentPage('home')} />
  }

  if (currentPage === 'register') {
    return <RegisterPage onBack={() => setCurrentPage('home')} />
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #d32f2f 0%, #c2185b 50%, #ff6b6b 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Floating Elements */}
      <Box sx={{ position: 'absolute', top: '10%', left: '10%', width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }} />
      <Box sx={{ position: 'absolute', top: '60%', right: '15%', width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }} />
      <Box sx={{ position: 'absolute', bottom: '20%', left: '20%', width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)' }} />
      
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'center',
          py: 4
        }}>
          {/* Left Side - Content */}
          <Box sx={{ flex: 1, textAlign: { xs: 'center', md: 'left' } }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Typography 
                variant="h1" 
                sx={{
                  fontSize: { xs: '3rem', md: '4.5rem' },
                  fontWeight: 800,
                  color: 'white',
                  mb: 2,
                  textShadow: '0 4px 20px rgba(0,0,0,0.3)'
                }}
              >
                Content
                <Box component="span" sx={{ 
                  background: 'linear-gradient(45deg, #feca57, #ff9ff3)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'block'
                }}>
                  Creation
                </Box>
              </Typography>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Typography 
                variant="h5" 
                sx={{
                  color: 'rgba(255,255,255,0.9)',
                  mb: 4,
                  fontWeight: 300,
                  lineHeight: 1.6
                }}
              >
                Streamline your content creation workflow with our powerful management system. 
                Organize projects, collaborate with teams, and deliver amazing content.
              </Typography>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center' }}>
                <Button 
                  variant="contained"
                  size="large"
                  startIcon={<PersonAddOutlined />}
                  onClick={() => setCurrentPage('register')}
                  sx={{
                    px: 4,
                    py: 2,
                    borderRadius: 3,
                    background: 'linear-gradient(45deg, #d32f2f 30%, #c2185b 90%)',
                    boxShadow: '0 8px 32px rgba(211, 47, 47, 0.4)',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    minWidth: 180,
                    '&:hover': {
                      background: 'linear-gradient(45deg, #9a0007 30%, #8c0032 90%)',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 12px 40px rgba(211, 47, 47, 0.6)',
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Get Started
                </Button>
                
                <Button 
                  variant="outlined"
                  size="large"
                  startIcon={<LoginOutlined />}
                  onClick={() => setCurrentPage('login')}
                  sx={{
                    px: 4,
                    py: 2,
                    borderRadius: 3,
                    borderWidth: 2,
                    borderColor: 'rgba(255,255,255,0.3)',
                    color: 'white',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    minWidth: 180,
                    backdropFilter: 'blur(10px)',
                    background: 'rgba(255,255,255,0.1)',
                    '&:hover': {
                      borderColor: 'rgba(255,255,255,0.6)',
                      background: 'rgba(255,255,255,0.2)',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 8px 32px rgba(255,255,255,0.2)',
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Login
                </Button>
              </Box>
            </motion.div>
          </Box>
          

        </Box>
      </Container>
      <RegisterModal />
    </Box>
  )
}