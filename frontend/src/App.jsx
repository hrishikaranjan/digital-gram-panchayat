import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { PublicLayout, DashLayout, home } from './layouts/Layouts'
import { Spinner } from './components/UI'
import * as P from './pages/Public'
import { Login, Register } from './pages/Auth'
import * as C from './pages/Citizen'
import * as A from './pages/Admin'
import * as S from './pages/Super'

function Guard({ role, children }) {
  const { user, loading } = useApp()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={home(user)} replace />
  return children
}
export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<P.Home />} /><Route path="about" element={<P.About />} /><Route path="services" element={<P.Services />} />
      <Route path="schemes" element={<P.Schemes />} /><Route path="notices" element={<P.Notices />} /><Route path="projects" element={<P.Projects />} />
      <Route path="map" element={<P.VillageMap />} /><Route path="emergency" element={<P.Emergency />} /><Route path="contact" element={<P.Contact />} />
      <Route path="login" element={<Login />} /><Route path="register" element={<Register />} />
    </Route>
    <Route path="citizen" element={<Guard role="citizen"><DashLayout base="/citizen" /></Guard>}>
      <Route index element={<C.CitizenHome />} /><Route path="profile" element={<C.Profile />} /><Route path="apply" element={<C.Apply />} /><Route path="applications" element={<C.MyApps />} />
      <Route path="complaint" element={<C.ComplaintForm />} /><Route path="complaints" element={<C.MyComplaints />} /><Route path="schemes" element={<P.Schemes />} />
      <Route path="notices" element={<P.Notices />} /><Route path="projects" element={<P.Projects />} /><Route path="chat" element={<C.Chat />} /><Route path="feedback" element={<C.FeedbackPage />} />
    </Route>
    <Route path="admin" element={<Guard role="admin"><DashLayout base="/admin" /></Guard>}>
      <Route index element={<A.AdminHome />} /><Route path="citizens" element={<A.Citizens />} /><Route path="applications" element={<A.AdminApps />} /><Route path="complaints" element={<A.AdminComplaints />} />
      <Route path="schemes" element={<A.AdminSchemes />} /><Route path="notices" element={<A.AdminNotices />} /><Route path="projects" element={<A.AdminProjects />} />
      <Route path="locations" element={<A.AdminLocations />} /><Route path="feedback" element={<A.AdminFeedback />} /><Route path="reports" element={<A.Reports />} />
    </Route>
    <Route path="super" element={<Guard role="super_admin"><DashLayout base="/super" /></Guard>}>
      <Route index element={<S.SuperHome />} /><Route path="panchayats" element={<S.Panchayats />} /><Route path="admins" element={<S.Users withForm />} />
      <Route path="users" element={<S.Users />} /><Route path="analytics" element={<S.SuperAnalytics />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
