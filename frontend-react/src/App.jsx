import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import StaffLayout from "./components/StaffLayout.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Explore = lazy(() => import("./pages/Explore.jsx"));
const EventDetail = lazy(() => import("./pages/EventDetail.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const Payment = lazy(() => import("./pages/Payment.jsx"));
const Ticket = lazy(() => import("./pages/Ticket.jsx"));
const TicketSuccess = lazy(() => import("./pages/TicketSuccess.jsx"));
const TicketLookup = lazy(() => import("./pages/TicketLookup.jsx"));
const TiketGelang = lazy(() => import("./pages/TiketGelang.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const OurJourney = lazy(() => import("./pages/OurJourney.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Articles = lazy(() => import("./pages/Articles.jsx"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail.jsx"));
const FaqPage = lazy(() => import("./pages/FaqPage.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const UserProfile = lazy(() => import("./pages/UserProfile.jsx"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard.jsx"));
const AdminArticles = lazy(() => import("./pages/admin/Articles.jsx"));
const AdminArticleCategories = lazy(() => import("./pages/admin/ArticleCategories.jsx"));
const Tamu = lazy(() => import("./pages/admin/Tamu.jsx"));
const PaymentMethods = lazy(() => import("./pages/admin/PaymentMethods.jsx"));
const RevenueReport = lazy(() => import("./pages/admin/RevenueReport.jsx"));
const Transaksi = lazy(() => import("./pages/admin/Transaksi.jsx"));
const BuktiEmail = lazy(() => import("./pages/admin/BuktiEmail.jsx"));
const Events = lazy(() => import("./pages/admin/Events.jsx"));
const Users = lazy(() => import("./pages/admin/Users.jsx"));
const AuditLogs = lazy(() => import("./pages/admin/AuditLogs.jsx"));
const CityImages = lazy(() => import("./pages/admin/CityImages.jsx"));
const BraceletOrders = lazy(() => import("./pages/admin/BraceletOrders.jsx"));
const BraceletPage = lazy(() => import("./pages/admin/BraceletPage.jsx"));
const ContactMessages = lazy(() => import("./pages/admin/ContactMessages.jsx"));
const Scanner = lazy(() => import("./pages/petugas/Scanner.jsx"));
const PetugasTamu = lazy(() => import("./pages/petugas/Tamu.jsx"));
const PetugasPayments = lazy(() => import("./pages/petugas/Payments.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Suspense fallback={<div className="p-8 text-center font-mono text-ink/60">Memuat...</div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/event/:slug" element={<EventDetail />} />
          <Route path="/checkout/:slug" element={<Checkout />} />
          <Route path="/ticket/:qrToken" element={<Ticket />} />
          <Route path="/ticket-success/:qrToken" element={<TicketSuccess />} />
          <Route path="/payment/:qrToken" element={<Payment />} />
          <Route path="/payment/finish/:qrToken" element={<Payment />} />
          <Route path="/cek-tiket" element={<TicketLookup />} />
          <Route path="/tiket-gelang" element={<TiketGelang />} />
          <Route path="/hubungi" element={<Contact />} />
          <Route path="/our-journey" element={<OurJourney />} />
          <Route path="/tentang" element={<About />} />
          <Route path="/artikel" element={<Articles />} />
          <Route path="/artikel/:slug" element={<ArticleDetail />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/profil"
            element={
              <Protected role="user">
                <UserProfile />
              </Protected>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<Protected role="admin"><AdminLayout /></Protected>}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/transaksi" element={<Transaksi />} />
          <Route path="/admin/email-bukti" element={<BuktiEmail />} />
          <Route path="/admin/tamu" element={<Tamu />} />
          <Route path="/admin/events" element={<Events />} />
          <Route path="/admin/articles" element={<AdminArticles />} />
          <Route path="/admin/article-categories" element={<AdminArticleCategories />} />
          <Route path="/admin/city-images" element={<CityImages />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/audit-logs" element={<AuditLogs />} />
          <Route path="/admin/bracelet-page" element={<BraceletPage />} />
          <Route path="/admin/bracelet-orders" element={<BraceletOrders />} />
          <Route path="/admin/contact-messages" element={<ContactMessages />} />
          <Route path="/admin/payment-methods" element={<PaymentMethods />} />
          <Route path="/admin/reports/revenue" element={<RevenueReport />} />
        </Route>

        <Route element={<Protected role="petugas"><StaffLayout /></Protected>}>
          <Route path="/petugas" element={<Scanner />} />
          <Route path="/petugas/tamu" element={<PetugasTamu />} />
          <Route path="/petugas/payments" element={<PetugasPayments />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}