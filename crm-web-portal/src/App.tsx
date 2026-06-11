import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import Home from "./pages/Dashboard/Home";
import ProductList from "./pages/Products/ProductList";
import ProductForm from "./pages/Products/ProductForm";
import LeadList from "./pages/Leads/LeadList";
import LeadForm from "./pages/Leads/LeadForm";
import LeadDetail from "./pages/Leads/LeadDetail";
import AgentList from "./pages/Agents/AgentList";
import AgentForm from "./pages/Agents/AgentForm";
import AgentDetail from "./pages/Agents/AgentDetail";
import LeadProductList from "./pages/LeadProducts/LeadProductList";
import LeadProductDetail from "./pages/LeadProducts/LeadProductDetail";
import ApplicationList from "./pages/Applications/ApplicationList";
import ApplicationDetail from "./pages/Applications/ApplicationDetail";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import GuestRoute from "./components/routes/GuestRoute";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Auth pages — only accessible when NOT logged in */}
          <Route element={<GuestRoute />}>
            <Route path="/signin" element={<SignIn />} />
          </Route>

          {/* Protected pages — require authentication */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index path="/" element={<Home />} />

              {/* Products Module */}
              <Route path="/products" element={<ProductList />} />
              <Route path="/products/add" element={<ProductForm />} />
              <Route path="/products/edit/:id" element={<ProductForm />} />

              {/* Agents Module */}
              <Route path="/agents" element={<AgentList />} />
              <Route path="/agents/add" element={<AgentForm />} />
              <Route path="/agents/edit/:id" element={<AgentForm />} />
              <Route path="/agents/:id" element={<AgentDetail />} />

              {/* Leads Module */}
              <Route path="/leads" element={<LeadList />} />
              <Route path="/leads/add" element={<LeadForm />} />
              <Route path="/leads/edit/:id" element={<LeadForm />} />
              <Route path="/leads/:id" element={<LeadDetail />} />

              {/* Lead Products Module */}
              <Route path="/lead-products" element={<LeadProductList />} />
              <Route path="/lead-product/:id" element={<LeadProductDetail />} />

              {/* Applications Module */}
              <Route path="/applications" element={<ApplicationList />} />
              <Route path="/applications/:id" element={<ApplicationDetail />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </>
  );
}
