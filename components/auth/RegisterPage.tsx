'use client'
import { Box, Typography, Stepper, Step, StepLabel } from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import EmailForm from './EmailForm'
import OtpForm from './OtpForm'
import ProfileForm from './ProfileForm'
import AddressForm from './AddressForm'
import RoleForm from './RoleForm'

const REGISTRATION_STEPS = ['Account', 'Verify', 'Profile', 'Address', 'Role'] as const

type RegistrationStep = 'email' | 'otp' | 'profile' | 'address' | 'role'

interface RegisterPageProps {
  onBack: () => void
}

export default function RegisterPage({ onBack }: RegisterPageProps) {
  const { registrationStep } = useAppStore()
  
  const getActiveStep = () => {
    switch (registrationStep) {
      case 'email': return 0
      case 'otp': return 1
      case 'profile': return 2
      case 'address': return 3
      case 'role': return 4
      default: return 0
    }
  }

  const renderForm = () => {
    switch (registrationStep) {
      case 'email': return <EmailForm onBack={onBack} />
      case 'otp': return <OtpForm />
      case 'profile': return <ProfileForm />
      case 'address': return <AddressForm />
      case 'role': return <RoleForm />
      default: return <EmailForm onBack={onBack} />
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
              S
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

      {/* Right Side - Registration Steps */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex',
        flexDirection: 'column',
        p: 4
      }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="600" color="#d32f2f" gutterBottom>
            Join Our Salon!
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create your account to access our premium salon management system
          </Typography>
          
          <Stepper activeStep={getActiveStep()} alternativeLabel sx={{ mb: 3 }}>
            {REGISTRATION_STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Box sx={{ 
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Box sx={{ width: '100%', maxWidth: 400 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={registrationStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderForm()}
              </motion.div>
            </AnimatePresence>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}