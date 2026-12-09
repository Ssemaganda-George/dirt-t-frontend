import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { PreferencesProvider } from './contexts/PreferencesContext'
import PublicLayout from './components/PublicLayout'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import VendorLayout from './components/VendorLayout'
import { PageTransition } from './components/PageTransition'
import { SmoothLoader } from './components/SmoothLoader'
import { AppVisitorTracker } from './components/AppVisitorTracker'

const Home = lazy(() => import('./pages/Home'))
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'))
const BookingFlow = lazy(() => import('./pages/BookingFlow'))
const ShopPurchasePage = lazy(() => import('./pages/ShopPurchasePage'))
const ServiceInquiry = lazy(() => import('./pages/ServiceInquiry'))
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const ServiceCategories = lazy(() => import('./pages/Services'))
const UserDashboard = lazy(() => import('./pages/Dashboard'))
const Login = lazy(() => import('./pages/Login'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const VerifyOtp = lazy(() => import('./pages/VerifyOtp'))
const VendorLogin = lazy(() => import('./pages/VendorLogin'))
const VendorPending = lazy(() => import('./pages/VendorPending'))
const VendorDashboard = lazy(() => import('./pages/vendor/Dashboard'))
const VendorServices = lazy(() => import('./pages/vendor/Services'))
const VendorBookings = lazy(() => import('./pages/vendor/Bookings'))
const VendorAvailability = lazy(() => import('./pages/vendor/Availability'))
const VendorMessages = lazy(() => import('./pages/vendor/Messages'))
const VendorInquiries = lazy(() => import('./pages/vendor/Inquiries'))
const VendorTransactions = lazy(() => import('./pages/vendor/Transactions'))
const VendorProfile = lazy(() => import('./pages/vendor/Profile'))
const VendorPublicProfile = lazy(() => import('./pages/VendorPublicProfile'))
const VendorSettings = lazy(() => import('./pages/vendor/Settings'))
const VendorTickets = lazy(() => import('./pages/vendor/Tickets'))
const VendorEvents = lazy(() => import('./pages/vendor/Events'))
const VendorVisitorActivity = lazy(() => import('./pages/vendor/VisitorActivity'))
const VendorPerformance = lazy(() => import('./pages/vendor/PerformanceReport'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Businesses = lazy(() => import('./pages/admin/Businesses'))
const AdminVendors = lazy(() => import('./pages/admin/Vendors'))
const AdminVendorDetail = lazy(() => import('./pages/admin/VendorDetail.tsx'))
const Messages = lazy(() => import('./pages/admin/Messages'))
const AdminInquiries = lazy(() => import('./pages/admin/Inquiries'))
const DataBreachIncidents = lazy(() => import('./pages/admin/DataBreachIncidents'))
const SecurityChangeAudit = lazy(() => import('./pages/admin/SecurityChangeAudit'))
const AdminProfile = lazy(() => import('./pages/admin/Profile'))
const AdminSettings = lazy(() => import('./pages/admin/Settings'))
const AdminServices = lazy(() => import('./pages/admin/Services').then(module => ({ default: module.Services })))
const AdminBookings = lazy(() => import('./pages/admin/Bookings').then(module => ({ default: module.Bookings })))
const Quotes = lazy(() => import('./pages/admin/Quotes'))
const Transactions = lazy(() => import('./pages/admin/Wallets').then(module => ({ default: module.Transactions })))
const DirtTrailsWallet = lazy(() => import('./pages/admin/DirtTrailsWallet').then(module => ({ default: module.DirtTrailsWallet })))
const Finance = lazy(() => import('./pages/admin/Finance').then(module => ({ default: module.Finance })))
const BalanceReleaseRequests = lazy(() => import('./pages/admin/BalanceReleaseRequests'))
const ConservationWallet = lazy(() => import('./pages/admin/ConservationWallet').then(module => ({ default: module.default })))
const TouristWallets = lazy(() => import('./pages/admin/TouristWallets').then(module => ({ default: module.default })))
const HeroVideoManager = lazy(() => import('./pages/admin/HeroVideoManager'))
const AdminVendorMessages = lazy(() => import('./pages/vendor/AdminVendorMessages'))
const Partnerships = lazy(() => import('./pages/admin/Partnerships'))
const AdminConservationTrees = lazy(() => import('./pages/admin/conservation/Trees').then(m => ({ default: m.default })))
const AdminConservationTeams = lazy(() => import('./pages/admin/conservation/Teams').then(m => ({ default: m.default })))
const AdminConservationCommercial = lazy(() => import('./pages/admin/ConservationCommercial'))

// Create Safari Page
const CreateSafariPage = lazy(() => import('./pages/CreateSafariPage'));
const TripPlanner = lazy(() => import('./pages/TripPlanner'));
const PartnerWithUs = lazy(() => import('./pages/PartnerWithUs'))
const ScanEvent = lazy(() => import('./pages/ScanEvent'))
const RequestOTP = lazy(() => import('./pages/RequestOTP'))
const TicketReceipt = lazy(() => import('./pages/TicketReceipt'))
const VerifyTicket = lazy(() => import('./pages/VerifyTicket'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Payment = lazy(() => import('./pages/Payment'))
const PaymentReturn = lazy(() => import('./pages/PaymentReturn'))
const AdminTickets = lazy(() => import('./pages/admin/Tickets'))
const BookingDetail = lazy(() => import('./pages/BookingDetail'))
const Tourists = lazy(() => import('./pages/admin/Tourists'))
const ActivitiesServices = lazy(() => import('./pages/admin/ActivitiesServices').then(module => ({ default: module.ActivitiesServices })))
const HotelsServices = lazy(() => import('./pages/admin/HotelsServices').then(module => ({ default: module.HotelsServices })))
const RestaurantsServices = lazy(() => import('./pages/admin/RestaurantsServices').then(module => ({ default: module.RestaurantsServices })))
const ShopsServices = lazy(() => import('./pages/admin/ShopsServices').then(module => ({ default: module.ShopsServices })))
const ToursServices = lazy(() => import('./pages/admin/ToursServices').then(module => ({ default: module.ToursServices })))
const TransportServices = lazy(() => import('./pages/admin/TransportServices').then(module => ({ default: module.TransportServices })))
const EventsBookings = lazy(() => import('./pages/admin/EventsBookings').then(module => ({ default: module.EventsBookings })))
const FlightsBookings = lazy(() => import('./pages/admin/FlightsBookings').then(module => ({ default: module.FlightsBookings })))
const HotelsBookings = lazy(() => import('./pages/admin/HotelsBookings').then(module => ({ default: module.HotelsBookings })))
const RestaurantsBookings = lazy(() => import('./pages/admin/RestaurantsBookings').then(module => ({ default: module.RestaurantsBookings })))
const ShopsBookings = lazy(() => import('./pages/admin/ShopsBookings').then(module => ({ default: module.ShopsBookings })))
const ToursBookings = lazy(() => import('./pages/admin/ToursBookings').then(module => ({ default: module.ToursBookings })))
const TransportBookings = lazy(() => import('./pages/admin/TransportBookings').then(module => ({ default: module.TransportBookings })))
const VisitorActivity = lazy(() => import('./pages/admin/VisitorActivity').then(module => ({ default: module.VisitorActivity })))
const AdminReviews = lazy(() => import('./pages/admin/Reviews').then(module => ({ default: module.Reviews })))
const VendorTierManagement = lazy(() => import('./pages/admin/VendorTierManagement'))
const Vendors = lazy(() => import('./pages/admin/Vendors'))
const ReviewFromEmail = lazy(() => import('./pages/ReviewFromEmail'))
const QuotePay = lazy(() => import('./pages/QuotePay'))
const AdminPerformance = lazy(() => import('./pages/admin/PerformanceReport'))
const AdminFlaggedBookings = lazy(() => import('./pages/admin/FlaggedBookings'))

// Preload critical routes
const preloadCriticalRoutes = () => {
  // Preload login and common pages that users might visit
  import('./pages/Login')
  import('./pages/Dashboard')
  import('./pages/ServiceDetail')
  import('./pages/CategoryPage')
}

// Support pages
const HelpCenter = lazy(() => import('./pages/HelpCenter'))
const ContactUs = lazy(() => import('./pages/ContactUs'))
const Safety = lazy(() => import('./pages/Safety'))
const TermsOfService = lazy(() => import('./pages/TermsOfService'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TravelInsurance = lazy(() => import('./pages/TravelInsurance'))
const VisaProcessing = lazy(() => import('./pages/VisaProcessing'))
const InternetConnectivity = lazy(() => import('./pages/InternetConnectivity'))
const ReferBusiness = lazy(() => import('./pages/ReferBusiness'))
const ReferralForm = lazy(() => import('./pages/ReferralForm'))
const HospitalityClass = lazy(() => import('./pages/HospitalityClass'))
const Geotagging = lazy(() => import('./pages/conservation/Geotagging'))
const TreePlanting = lazy(() => import('./pages/conservation/TreePlanting'))
const CarbonCalculator = lazy(() => import('./pages/conservation/CarbonCalculator'))
const OffsetDonation = lazy(() => import('./pages/conservation/OffsetDonation'))
const OffsetCheckout = lazy(() => import('./pages/conservation/OffsetCheckout'))
const OffsetSuccess = lazy(() => import('./pages/conservation/OffsetSuccess'))
const TreeCreditStore = lazy(() => import('./pages/conservation/TreeCreditStore'))
const CarbonOffsetPurchase = lazy(() => import('./pages/conservation/CarbonOffsetPurchase'))
const OffsetCertificate = lazy(() => import('./pages/conservation/OffsetCertificate'))
const Donate = lazy(() => import('./pages/conservation/Donate'))

// Tourist pages
const TouristBookings = lazy(() => import('./pages/Bookings'))
const Saved = lazy(() => import('./pages/Saved'))
const TouristWallet = lazy(() => import('./pages/Wallet'))
const UserSettings = lazy(() => import('./pages/Settings'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const MessagesPage = lazy(() => import('./pages/Messages'))

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function App() {
  // Preload critical routes on app initialization
  useEffect(() => {
    preloadCriticalRoutes()
  }, [])

  return (
    <AuthProvider>
      <PreferencesProvider>
        <CartProvider>
          <Router>
              <AppVisitorTracker />
              <ScrollToTop />
              <ErrorBoundary>
              <Suspense fallback={<SmoothLoader type="home" message="Loading page..." />}>
              <Routes>
          {/* Public Routes */}
          <Route path="/review/:token" element={<ReviewFromEmail />} />
          <Route path="/pay/:token" element={<PublicLayout />}>
            <Route index element={<QuotePay />} />
          </Route>
          <Route path="/" element={<PublicLayout />}>
            <Route path="booking/:id" element={<BookingDetail />} />
            <Route index element={<Home />} />
            <Route path="scan/:id" element={<ScanEvent />} />
            <Route path="request-otp/:id" element={<RequestOTP />} />
            <Route path="tickets/:orderId" element={<TicketReceipt />} />
            <Route path="verify-ticket/:ticketCode" element={<VerifyTicket />} />
            <Route path="checkout/:orderId" element={<Checkout />} />
            <Route path="checkout/:orderId/payment" element={<Payment />} />
            <Route path="payment/return" element={<PaymentReturn />} />
            <Route path="service/:slug" element={<ServiceDetail />} />
            <Route path="service/:slug/purchase" element={<ShopPurchasePage />} />
            <Route path="service/:slug/book/:category" element={<BookingFlow />} />
            <Route path="service/:slug/inquiry" element={<ServiceInquiry />} />
            <Route path="vendor/:vendorId" element={<VendorPublicProfile />} />
            <Route path="services" element={<ServiceCategories />} />
            <Route path="profile" element={<UserDashboard />} />
            <Route path="category/:category" element={<PageTransition delay={300} skeletonType="service"><CategoryPage /></PageTransition>} />
            <Route path="create-safari" element={<CreateSafariPage />} />
            <Route path="plan" element={<TripPlanner />} />
            <Route path="plan/:id" element={<TripPlanner />} />
            {/* Support Pages */}
            <Route path="help" element={<HelpCenter />} />
            <Route path="contact" element={<ContactUs />} />
            <Route path="safety" element={<Safety />} />
            <Route path="terms" element={<TermsOfService />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
            <Route path="travel-insurance" element={<TravelInsurance />} />
            <Route path="visa-processing" element={<VisaProcessing />} />
            <Route path="internet-connectivity" element={<InternetConnectivity />} />
            <Route path="refer-business" element={<ReferBusiness />} />
            <Route path="referral-form" element={<ReferralForm />} />
            <Route path="hospitality-class" element={<HospitalityClass />} />
            <Route path="conservation/geotagging" element={<Geotagging />} />
            <Route path="conservation/tree-planting" element={<TreePlanting />} />
            <Route path="conservation/donate" element={<Donate />} />
            <Route path="conservation/carbon" element={<CarbonCalculator />} />
            <Route path="conservation/offset" element={<OffsetDonation />} />
            <Route path="conservation/checkout" element={<OffsetCheckout />} />
            <Route path="conservation/offset/success" element={<OffsetSuccess />} />
            <Route path="conservation/credits" element={<TreeCreditStore />} />
            <Route path="conservation/offsets" element={<CarbonOffsetPurchase />} />
            <Route path="conservation/offsets/certificate" element={<OffsetCertificate />} />
            <Route path="environment/donate" element={<Navigate to="/conservation/donate" replace />} />
            {/* Partner and Vendor Login Pages */}
            <Route path="partner" element={<PartnerWithUs />} />
            <Route path="vendor-login" element={<VendorLogin />} />
            <Route path="saved" element={<Saved />} />
          </Route>
          
          {/* Auth Routes */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/login" element={<Login />} />
          <Route path="/vendor-pending" element={<VendorPending />} />
          
          {/* Tourist Routes */}
          <Route
            path="/bookings"
            element={
              <ProtectedRoute requiredRole="tourist">
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TouristBookings />} />
          </Route>
          <Route
            path="/wallet"
            element={
              <ProtectedRoute requiredRole="tourist">
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TouristWallet />} />
          </Route>
          <Route
            path="/settings"
            element={
              <ProtectedRoute requiredRole="tourist">
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserSettings />} />
          </Route>
          <Route
            path="/edit-profile"
            element={
              <ProtectedRoute requiredRole="tourist">
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<EditProfile />} />
          </Route>
          <Route
            path="/messages"
            element={
              <ProtectedRoute requiredRole="tourist">
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<MessagesPage />} />
          </Route>
          
          {/* Vendor Routes */}
          <Route
            path="/vendor/*"
            element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<VendorDashboard />} />
            <Route path="profile" element={<VendorProfile />} />
            <Route path="settings" element={<VendorSettings />} />
            <Route path="services" element={<VendorServices />} />
            <Route path="events" element={<VendorEvents />} />
            <Route path="bookings" element={<VendorBookings />} />
            <Route path="availability" element={<VendorAvailability />} />
            <Route path="tickets" element={<VendorTickets />} />
            <Route path="messages" element={<VendorMessages />} />
            <Route path="inquiries" element={<VendorInquiries />} />
            <Route path="transactions" element={<VendorTransactions />} />
            <Route path="visitor-activity" element={<VendorVisitorActivity />} />
            <Route path="performance" element={<VendorPerformance />} />
          </Route>
          
          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requiredRole="admin">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="businesses" element={<Businesses />} />
            <Route path="tourists" element={<Tourists />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="services/activities" element={<ActivitiesServices />} />
            <Route path="services/hotels" element={<HotelsServices />} />
            <Route path="services/restaurants" element={<RestaurantsServices />} />
            <Route path="services/shops" element={<ShopsServices />} />
            <Route path="services/tours" element={<ToursServices />} />
            <Route path="services/transport" element={<TransportServices />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="quotes" element={<Quotes />} />
            <Route path="bookings/events" element={<EventsBookings />} />
            <Route path="bookings/flights" element={<FlightsBookings />} />
            <Route path="bookings/hotels" element={<HotelsBookings />} />
            <Route path="bookings/restaurants" element={<RestaurantsBookings />} />
            <Route path="bookings/shops" element={<ShopsBookings />} />
            <Route path="bookings/tours" element={<ToursBookings />} />
            <Route path="bookings/transport" element={<TransportBookings />} />
            <Route path="bookings/flagged" element={<AdminFlaggedBookings />} />
            <Route path="messages" element={<Messages />} />
            <Route path="inquiries" element={<AdminInquiries />} />
            <Route path="data-breach-incidents" element={<DataBreachIncidents />} />
            <Route path="security-change-audit" element={<SecurityChangeAudit />} />
            <Route path="tickets" element={<AdminTickets />} />
            <Route path="partnerships" element={<Partnerships />} />
            <Route path="conservation/trees" element={<AdminConservationTrees />} />
            <Route path="conservation/teams" element={<AdminConservationTeams />} />
            <Route path="conservation/commercial" element={<AdminConservationCommercial />} />
            <Route path="wallets" element={<Transactions />} />
            <Route path="vendors" element={<AdminVendors />} />
            <Route path="vendors/:id" element={<AdminVendorDetail />} />
            <Route path="dirt-trails-wallet" element={<DirtTrailsWallet />} />
            <Route path="conservation-wallet" element={<ConservationWallet />} />
            <Route path="tourist-wallets" element={<TouristWallets />} />
            <Route path="finance" element={<Finance />} />
            <Route path="balance-release-requests" element={<BalanceReleaseRequests />} />
            <Route path="vendor-messages" element={
              <ProtectedRoute requiredRole="admin">
                <AdminVendorMessages />
              </ProtectedRoute>
            } />
            <Route path="hero-video" element={<HeroVideoManager />} />
            <Route path="visitor-activity" element={<VisitorActivity />} />
            <Route path="performance" element={<AdminPerformance />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="vendor-tiers" element={<VendorTierManagement />} />
            <Route path="vendors" element={<Vendors />} />
          </Route>
          <Route path="/unauthorized" element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">Unauthorized</h1>
                <p className="text-gray-600">You don't have permission to access this page.</p>
              </div>
            </div>
          } />
        </Routes>
            </Suspense>
            </ErrorBoundary>
          </Router>
      </CartProvider>
    </PreferencesProvider>
  </AuthProvider>
  );
}

export default App
