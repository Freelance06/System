'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { TextField, Button, Box, Typography, Grid, Link, CircularProgress } from '@mui/material'
import { motion } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'

const schema = z.object({
  otp: z.string()
    .length(6, 'OTP must be 6 digits')
    .regex(/^[0-9]+$/, 'OTP must contain only numbers')
})

type FormData = z.infer<typeof schema>

export default function OtpForm() {
  const { setRegistrationStep, registrationData } = useAppStore()
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  
  const { handleSubmit, formState: { errors }, setValue, trigger } = useForm<FormData>({
    resolver: zodResolver(schema)
  })
  
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])
  
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendCooldown])
  
  const handleOtpChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return
    
    const newOtpValues = [...otpValues]
    newOtpValues[index] = value.slice(-1)
    setOtpValues(newOtpValues)
    
    const otpString = newOtpValues.join('')
    setValue('otp', otpString)
    trigger('otp')
    
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }
  
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }
  
  const handleResendOtp = async () => {
    setResendLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
        },
        body: JSON.stringify({
          username: registrationData.username,
          email: registrationData.email,
          password: registrationData.password
        })
      })
      
      if (response.ok) {
        toast.success('New OTP sent to your email!')
        setResendCooldown(60)
        setOtpValues(['', '', '', '', '', ''])
        inputRefs.current[0]?.focus()
      }
    } catch (error) {
      toast.error('Failed to resend OTP')
    } finally {
      setResendLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
        },
        body: JSON.stringify({
          username: registrationData.username,
          otp: data.otp
        })
      })
      
      if (response.ok) {
        toast.success('OTP verified successfully!')
        setRegistrationStep('profile')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Invalid OTP')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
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
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box textAlign="center">
          <Typography variant="h6" gutterBottom>
            Enter Verification Code
          </Typography>
          <Typography variant="body2" color="text.secondary">
            We've sent a 6-digit code to {registrationData.email}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
          {otpValues.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <TextField
                inputRef={(el) => (inputRefs.current[index] = el)}
                value={value}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                inputProps={{
                  maxLength: 1,
                  style: { textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }
                }}
                sx={{
                  width: 50,
                  '& .MuiOutlinedInput-root': {
                    height: 60,
                    '&.Mui-focused': {
                      '& fieldset': {
                        borderWidth: 2,
                        borderColor: 'primary.main'
                      }
                    }
                  }
                }}
                error={!!errors.otp}
              />
            </motion.div>
          ))}
        </Box>
        
        {errors.otp && (
          <Typography variant="caption" color="error" textAlign="center">
            {errors.otp.message}
          </Typography>
        )}
        
        <Button 
          type="submit" 
          variant="contained" 
          fullWidth
          disabled={loading || otpValues.join('').length !== 6}
          sx={{ height: 48 }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify Code'}
        </Button>
        
        <Box textAlign="center">
          <Typography variant="body2" color="text.secondary">
            Didn't receive the code?
          </Typography>
          <Link
            component="button"
            type="button"
            onClick={handleResendOtp}
            disabled={resendCooldown > 0 || resendLoading}
            sx={{ mt: 1 }}
          >
            {resendLoading ? (
              <CircularProgress size={16} />
            ) : resendCooldown > 0 ? (
              `Resend in ${resendCooldown}s`
            ) : (
              'Resend Code'
            )}
          </Link>
        </Box>
      </Box>
    </motion.div>
  )
}