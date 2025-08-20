'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { TextField, Button, Box, InputAdornment, IconButton, Alert, CircularProgress, LinearProgress, Typography, List, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { Person, Email, Lock, Visibility, VisibilityOff, CheckCircle, Pin, TextFields, AlternateEmail, Security, KeyboardArrowUp, KeyboardArrowDown, Tag } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'

const commonDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com']

const schema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
    .regex(/^[a-zA-Z]/, 'Username must start with a letter'),
  email: z.string()
    .email('Invalid email format')
    .refine(email => {
      const domain = email.split('@')[1]
      return commonDomains.includes(domain)
    }, 'Please use a common email provider (Gmail, Yahoo, Outlook, etc.)'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

type FormData = z.infer<typeof schema>

const getPasswordStrength = (password: string) => {
  let score = 0
  if (password.length >= 8) score += 25
  if (/[A-Z]/.test(password)) score += 25
  if (/[a-z]/.test(password)) score += 25
  if (/[0-9]/.test(password)) score += 12.5
  if (/[^A-Za-z0-9]/.test(password)) score += 12.5
  return Math.min(score, 100)
}

const getStrengthColor = (strength: number) => {
  if (strength < 50) return 'error'
  if (strength < 75) return 'warning'
  return 'success'
}

const getStrengthText = (strength: number) => {
  if (strength < 50) return 'Weak'
  if (strength < 75) return 'Medium'
  return 'Strong'
}

const getUsernameRequirements = (username: string) => {
  return [
    { text: '3-20 characters long', met: username.length >= 3 && username.length <= 20, icon: TextFields },
    { text: 'Starts with a letter', met: /^[a-zA-Z]/.test(username), icon: KeyboardArrowUp },
    { text: 'Only letters, numbers, and underscores', met: /^[a-zA-Z0-9_]*$/.test(username), icon: Tag }
  ]
}

const getEmailRequirements = (email: string) => {
  const domain = email.includes('@') ? email.split('@')[1] : ''
  return [
    { text: 'Valid email format', met: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), icon: AlternateEmail },
    { text: 'Common email provider', met: commonDomains.includes(domain), icon: Security }
  ]
}

const getPasswordRequirements = (password: string) => {
  return [
    { text: 'At least 8 characters', met: password.length >= 8, icon: TextFields },
    { text: 'One uppercase letter', met: /[A-Z]/.test(password), icon: KeyboardArrowUp },
    { text: 'One lowercase letter', met: /[a-z]/.test(password), icon: KeyboardArrowDown },
    { text: 'One number', met: /[0-9]/.test(password), icon: Pin },
    { text: 'One special character', met: /[^A-Za-z0-9]/.test(password), icon: Tag }
  ]
}

const getConfirmPasswordRequirements = (password: string, confirmPassword: string) => {
  return [
    { text: 'Passwords match', met: password === confirmPassword && confirmPassword.length > 0, icon: CheckCircle }
  ]
}

export default function EmailForm({ onBack }: { onBack?: () => void }) {
  const { updateRegistrationData, setRegistrationStep } = useAppStore()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema)
  })
  
  const watchedUsername = watch('username', '')
  const watchedEmail = watch('email', '')
  const watchedPassword = watch('password', '')
  const watchedConfirmPassword = watch('confirmPassword', '')
  const passwordStrength = getPasswordStrength(watchedPassword || '')

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
        },
        body: JSON.stringify({
          username: data.username,
          email: data.email,
          password: data.password
        })
      })
      
      if (response.ok) {
        updateRegistrationData({ username: data.username, email: data.email, password: data.password })
        toast.success('OTP sent to your email!')
        setRegistrationStep('otp')
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Registration failed')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {error && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box>
          <TextField
            {...register('username')}
            label="Username"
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

        </Box>
        
        <Box>
          <TextField
            {...register('email')}
            label="Email"
            type="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
          />
          {watchedEmail && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Email Requirements:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {getEmailRequirements(watchedEmail).map((req, index) => {
                    const IconComponent = req.icon
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.1 }}
                      >
                        <ListItem sx={{ py: 0.25, px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 28 }}>
                            <motion.div
                              animate={req.met ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}}
                              transition={{ duration: 0.3 }}
                            >
                              {req.met ? (
                                <CheckCircle color="success" sx={{ fontSize: 16 }} />
                              ) : (
                                <IconComponent color="disabled" sx={{ fontSize: 16 }} />
                              )}
                            </motion.div>
                          </ListItemIcon>
                          <ListItemText 
                            primary={req.text}
                            primaryTypographyProps={{
                              variant: 'caption',
                              color: req.met ? 'success.main' : 'text.secondary',
                              sx: { textDecoration: req.met ? 'none' : 'line-through' }
                            }}
                          />
                        </ListItem>
                      </motion.div>
                    )
                  })}
                </List>
              </Box>
            </motion.div>
          )}
        </Box>
        
        <Box>
          <TextField
            {...register('password')}
            label="Password"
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
              ),
            }}
          />
          {watchedPassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Password Strength:
                  </Typography>
                  <Typography 
                    variant="caption" 
                    color={`${getStrengthColor(passwordStrength)}.main`}
                    sx={{ fontWeight: 'bold' }}
                  >
                    {getStrengthText(passwordStrength)}
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={passwordStrength} 
                  color={getStrengthColor(passwordStrength)}
                  sx={{ height: 4, borderRadius: 2, mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Password Requirements:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {getPasswordRequirements(watchedPassword).map((req, index) => {
                    const IconComponent = req.icon
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.1 }}
                      >
                        <ListItem sx={{ py: 0.25, px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 28 }}>
                            <motion.div
                              animate={req.met ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}}
                              transition={{ duration: 0.3 }}
                            >
                              {req.met ? (
                                <CheckCircle color="success" sx={{ fontSize: 16 }} />
                              ) : (
                                <IconComponent color="disabled" sx={{ fontSize: 16 }} />
                              )}
                            </motion.div>
                          </ListItemIcon>
                          <ListItemText 
                            primary={req.text}
                            primaryTypographyProps={{
                              variant: 'caption',
                              color: req.met ? 'success.main' : 'text.secondary',
                              sx: { textDecoration: req.met ? 'none' : 'line-through' }
                            }}
                          />
                        </ListItem>
                      </motion.div>
                    )
                  })}
                </List>
              </Box>
            </motion.div>
          )}
        </Box>
        
        <Box>
          <TextField
            {...register('confirmPassword')}
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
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
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {watchedConfirmPassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Confirmation Requirements:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {getConfirmPasswordRequirements(watchedPassword, watchedConfirmPassword).map((req, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.1 }}
                    >
                      <ListItem sx={{ py: 0.25, px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <motion.div
                            animate={req.met ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            {req.met ? (
                              <CheckCircle color="success" sx={{ fontSize: 16 }} />
                            ) : (
                              <Lock color="disabled" sx={{ fontSize: 16 }} />
                            )}
                          </motion.div>
                        </ListItemIcon>
                        <ListItemText 
                          primary={req.text}
                          primaryTypographyProps={{
                            variant: 'caption',
                            color: req.met ? 'success.main' : 'text.secondary',
                            sx: { textDecoration: req.met ? 'none' : 'line-through' }
                          }}
                        />
                      </ListItem>
                    </motion.div>
                  ))}
                </List>
              </Box>
            </motion.div>
          )}
        </Box>
        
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
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Continue'}
        </Button>
        
        <Button 
          variant="outlined" 
          fullWidth
          onClick={onBack || (() => window.location.href = '/')}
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
  )
}