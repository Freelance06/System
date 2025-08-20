'use client'
import { Button, Box, Typography, InputAdornment, IconButton, TextField, Alert, CircularProgress } from '@mui/material'
import { Person, Lock, Visibility, VisibilityOff } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'

const schema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required')
})

type FormData = z.infer<typeof schema>

interface LoginPageProps {
  onBack: () => void
}

export default function LoginPage({ onBack }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [csrfToken, setCsrfToken] = useState('')
  
  useEffect(() => {
    // Generate CSRF token
    setCsrfToken(Math.random().toString(36).substring(2) + Date.now().toString(36))
  }, [])
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': csrfToken
        },
        body: JSON.stringify(data)
      })
      
      if (response.ok) {
        const result = await response.json()
        toast.success('Login successful!')
        
        // Redirect to role-specific dashboard
        window.location.href = result.redirectUrl
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Login failed')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
    }}>
      {/* Left Side - Illustration */}
      <Box sx={{ 
        flex: 1, 
        display: { xs: 'none', md: 'flex' },
        alignItems: 'center',
        justifyContent: 'center',
        p: 4,
        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <Box sx={{ 
            width: 400, 
            height: 300,
            background: 'linear-gradient(135deg, #81c784 0%, #4fc3f7 100%)',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Box sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: '#d32f2f',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '2.5rem',
              fontWeight: 'bold'
            }}>
              L
            </Box>
            
            <Box sx={{
              position: 'absolute',
              top: 20,
              right: 30,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.3)'
            }} />
            <Box sx={{
              position: 'absolute',
              bottom: 40,
              left: 40,
              width: 15,
              height: 15,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.4)'
            }} />
          </Box>
        </motion.div>
      </Box>

      {/* Right Side - Login Form */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 4
      }}>
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          style={{ width: '100%', maxWidth: 400 }}
        >
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight="600" color="#d32f2f" gutterBottom>
              Welcome Back!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to your content creation account
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}
            
            <TextField
              {...register('username')}
              label="Username"
              placeholder="Enter your username"
              error={!!errors.username}
              helperText={errors.username?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              {...register('password')}
              label="Password"
              placeholder="••••••••••"
              type={showPassword ? 'text' : 'password'}
              error={!!errors.password}
              helperText={errors.password?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                height: 48,
                background: 'linear-gradient(45deg, #d32f2f 30%, #c2185b 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #9a0007 30%, #8c0032 90%)',
                }
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={onBack}
              sx={{
                height: 48,
                borderColor: '#d32f2f',
                color: '#d32f2f',
                '&:hover': {
                  borderColor: '#9a0007',
                  background: 'rgba(211, 47, 47, 0.04)'
                }
              }}
            >
              Back to Home
            </Button>


          </Box>
        </motion.div>
      </Box>
    </Box>
  )
}