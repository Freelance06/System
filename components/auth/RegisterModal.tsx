'use client'
import { Dialog, DialogContent, DialogTitle, IconButton, Stepper, Step, StepLabel, Box, Fade } from '@mui/material'
import { Close } from '@mui/icons-material'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import EmailForm from './EmailForm'
import OtpForm from './OtpForm'
import ProfileForm from './ProfileForm'
import AddressForm from './AddressForm'
import RoleForm from './RoleForm'

const steps = ['Account', 'Verify', 'Profile', 'Address', 'Role']

export default function RegisterModal() {
  const { showRegisterModal, registrationStep, setShowRegisterModal, resetRegistration } = useAppStore()
  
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

  const handleClose = () => {
    setShowRegisterModal(false)
    resetRegistration()
  }

  const renderForm = () => {
    switch (registrationStep) {
      case 'email': return <EmailForm />
      case 'otp': return <OtpForm />
      case 'profile': return <ProfileForm />
      case 'address': return <AddressForm />
      case 'role': return <RoleForm />
      default: return <EmailForm />
    }
  }

  return (
    <Dialog 
      open={showRegisterModal} 
      onClose={handleClose} 
      maxWidth="sm" 
      fullWidth
      TransitionComponent={Fade}
      TransitionProps={{ timeout: 300 }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f2 100%)',
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          Create Account
        </motion.div>
        <IconButton 
          onClick={handleClose}
          sx={{ 
            '&:hover': { 
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              transform: 'rotate(90deg)',
              transition: 'transform 0.2s ease-in-out'
            }
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      
      <Box sx={{ px: 3, pb: 1 }}>
        <Stepper activeStep={getActiveStep()} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
      
      <DialogContent sx={{ pt: 2 }}>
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
      </DialogContent>
    </Dialog>
  )
}