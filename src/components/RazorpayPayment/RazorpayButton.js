// src/components/RazorpayPayment/RazorpayButton.js
// ============================================
// RAZORPAY PAYMENT BUTTON COMPONENT
// ============================================

import React, { useState } from 'react'
import {
  CButton,
  CSpinner,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'
import { generateInvoicePDF, downloadPDF } from '../../utils/generateInvoicePDF'

const RazorpayButton = ({
  userRole = 'user',
  firstName = '',
  lastName = '',
  email = '',
  mobileNumber = '',
  memberId = '',
  memberName = '',
  hasValidMember = false,
  onPaymentSuccess,
  onPaymentError,
  onBeforePayment,
  userId,
  loginId,
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(null)

  const API_BASE = import.meta.env.VITE_API_URL

  // Amount mapping
  const amountMap = {
    user: hasValidMember ? '₹60' : '₹160',
    vendor: '₹500',
    member: '₹590',
  }

  const handlePayment = async () => {
    if (onBeforePayment && onBeforePayment() === false) {
      return
    }

    setLoading(true)

    try {
      console.log('📝 Step 1: Creating Razorpay order...')

      // Step 1: Create Razorpay order
      const orderResponse = await fetch(`${API_BASE}razorpay-create-order.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userRole: userRole || 'user',
          firstName,
          lastName,
          email,
          mobileNumber,
          memberId,
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderData.success) {
        throw new Error(orderData.razorpay_error || orderData.error || 'Failed to create payment order')
      }

      console.log('✅ Order created:', orderData.orderId)

      // Step 2: Prepare Razorpay options
      console.log('📝 Step 2: Opening Razorpay payment gateway...')

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: 'AarogyaDoot',
        description: `${userRole.toUpperCase()} Registration Payment`,
        image: '/logo.png',
        prefill: {
          name: `${firstName} ${lastName}`,
          email: email,
          contact: mobileNumber,
        },
        handler: async (paymentResponse) => {
          try {
            console.log('💳 Step 3: Payment completed, verifying...')

            // Step 3: Verify payment on backend
            const verifyResponse = await fetch(`${API_BASE}razorpay-verify-payment.php`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                userRole: userRole || 'user',
                userId: userId,
                loginId: loginId,
              }),
            })

            const verifyData = await verifyResponse.json()

            if (!verifyData.success) {
              throw new Error(verifyData.error || 'Payment verification failed')
            }

            console.log('✅ Payment verified successfully')

            // Step 4: Generate PDF
            console.log('📝 Step 4: Generating PDF invoice...')

            const pdfDoc = generateInvoicePDF({
              orderId: paymentResponse.razorpay_order_id,
              paymentId: paymentResponse.razorpay_payment_id,
              amount: orderData.amount,
              userRole: userRole || 'user',
              firstName,
              lastName,
              email,
              mobileNumber,
              paymentDate: new Date().toISOString(),
              memberId: orderData.memberId || memberId,
              memberName: orderData.memberName || memberName,
            })

            downloadPDF(pdfDoc, paymentResponse.razorpay_payment_id)
            console.log('✅ PDF downloaded')

            // Step 5: Show success modal
            console.log('📝 Step 5: Showing success message...')

            setPaymentSuccess({
              paymentId: paymentResponse.razorpay_payment_id,
              orderId: paymentResponse.razorpay_order_id,
              amount: orderData.amount,
            })

            setShowModal(true)

            // Auto-close and callback after 3 seconds
            setTimeout(() => {
              if (onPaymentSuccess) {
                onPaymentSuccess({
                  paymentId: paymentResponse.razorpay_payment_id,
                  orderId: paymentResponse.razorpay_order_id,
                  signature: paymentResponse.razorpay_signature,
                  amount: orderData.amount,
                  paymentDate: verifyData.paymentDate,
                })
              }
            }, 3000)
          } catch (error) {
            console.error('❌ Verification error:', error)
            if (onPaymentError) onPaymentError(error.message)
            setLoading(false)
          }
        },
        modal: {
          ondismiss: () => {
            console.log('⚠️ User cancelled payment')
            setLoading(false)
            if (onPaymentError) onPaymentError('Payment cancelled by user')
          },
        },
      }

      // Step 3: Load Razorpay script dynamically
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onerror = () => {
        setLoading(false)
        if (onPaymentError) onPaymentError('Failed to load Razorpay payment gateway')
      }
      script.onload = () => {
        if (window.Razorpay) {
          const rzp = new window.Razorpay(options)
          rzp.open()
        }
      }
      document.body.appendChild(script)
    } catch (error) {
      console.error('❌ Payment error:', error)
      if (onPaymentError) onPaymentError(error.message)
      setLoading(false)
    }
  }

  return (
    <>
      <CButton
        color="success"
        onClick={handlePayment}
        disabled={disabled || loading}
        className="w-100 py-2"
      >
        {loading && <CSpinner size="sm" className="me-2" />}
        {loading ? 'Processing Payment...' : `Pay Now ${amountMap[userRole] || '₹150'}`}
      </CButton>

      {/* Success Modal */}
      <CModal visible={showModal} onClose={() => setShowModal(false)} backdrop="static">
        <CModalHeader closeButton={false}>
          <CModalTitle>✅ Payment Successful</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="text-center mb-3">
            <div style={{ fontSize: '48px', color: 'green' }}>✓</div>
          </div>
          <p>Your payment has been verified successfully!</p>
          <p className="mb-2">
            <strong>Payment ID:</strong> <br />
            <code style={{ fontSize: '12px' }}>{paymentSuccess?.paymentId}</code>
          </p>
          <p className="mb-2">
            <strong>Amount:</strong> ₹{((paymentSuccess?.amount || 0) / 100).toFixed(2)}
          </p>
          <p className="text-muted mb-0">
            Your receipt PDF has been downloaded. Proceeding with registration...
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="primary" onClick={() => setShowModal(false)}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default RazorpayButton
