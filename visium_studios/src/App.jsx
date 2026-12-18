// src/App.jsx
import { useEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { CurtainNavigationProvider } from "./context/CurtainNavigationContext";
import Privacy from "./pages/Privacy";
import Header from "./shared/Header";
import Footer from "./shared/Footer";
import FloatingProjectCta from "./shared/FloatingProjectCta";
import Home from "./pages/Home";
import Work from "./pages/Work";
import Capabilities from "./pages/Capabilities";
import CapabilityDetail from "./pages/CapabilityDetail";
import Studio from "./pages/Studio";
import Insights from "./pages/Insights";
import InsightArticle from "./pages/InsightArticle";
import ServiceDetail from "./pages/ServiceDetail";
import CaseStudy from "./components/work/CaseStudy";
import CustomCursor from "./context/CustomCursor";
import Branding from "./components/footer_components/branding/Branding";
import LogoCreation from "./components/footer_components/branding/LogoCreation";
import VisualIdentity from "./components/footer_components/branding/VisualIdentity";
import BrandSystems from "./components/footer_components/branding/BrandSystems";
import Rebranding from "./components/footer_components/branding/Rebranding";
import ArtDirection from "./components/footer_components/branding/ArtDirection";
import Positioning from "./components/footer_components/branding/Positioning";
import ContactSection from "./components/home/ContactSection";
import StartAProject from "./pages/StartAProject";
import CallPage from "./components/project/CallPage";
import ProjectBriefForm from "./components/project/ProjectBriefForm";
import BookingCallForm from "./components/project/BookingCallForm";
import SeoMetadata from "./shared/SeoMetadata";
import SmoothScroll from "./components/motion/SmoothScroll";
import Intro from "./components/motion/Intro";
import AOS from "aos";
import "aos/dist/aos.css";
import ConsentBanner from "./components/ConsentBanner";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

function ScrollToHash() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace("#", "");
    let attempts = 0;
    let timeoutId = 0;

    const scrollToHash = () => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 30) {
        timeoutId = window.setTimeout(scrollToHash, 50);
      }
    };

    scrollToHash();
    return () => window.clearTimeout(timeoutId);
  }, [hash]);

  return null;
}

function App() {
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const [homeInverted, setHomeInverted] = useState(isHomePage);
  const [serviceCtaVisible, setServiceCtaVisible] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    AOS.init({
      duration: 420,
      easing: "ease-out-cubic",
      once: true,
      mirror: false,
    });
  }, []);

  const isBrandingPage = location.pathname === "/branding";
  const isInsightArticlePage = /^\/insights\/[^/]+\/?$/.test(location.pathname);
  const isCaseStudyPage = /^\/work\/[^/]+\/?$/.test(location.pathname);
  const isCapabilityDetailPage = /^\/capabilities\/[^/]+\/?$/.test(
    location.pathname,
  );
  const isServiceDetailPage = /^\/services\/[^/]+\/?$/.test(location.pathname);
  const showFloatingProjectCta =
    !/^\/(work|contact|privacy|startaproject|call-page|projectbriefform|booking-call-form)\/?$/i.test(
      location.pathname,
    );
  const showFooter =
    !isCaseStudyPage &&
    !isInsightArticlePage &&
    !isServiceDetailPage &&
    !isCapabilityDetailPage;
  const headerInverted = isBrandingPage
    ? false
    : isInsightArticlePage
      ? true
      : isCapabilityDetailPage
        ? true
        : homeInverted;

  return (
    <SmoothScroll>
      <CurtainNavigationProvider>
        <>
          <div className="relative overflow-x-clip bg-[#0B0B0B] text-white">
            <div
              ref={mainRef}
              className="relative z-10 bg-[#0B0B0B] text-white"
            >
              <Intro />
              <ScrollToTop />
              <ScrollToHash />
              <SeoMetadata />
              <CustomCursor inverted={headerInverted} />
              {!isInsightArticlePage && !isServiceDetailPage && (
                <Header inverted={headerInverted} />
              )}
              {showFloatingProjectCta && (
                <FloatingProjectCta
                  hideOnMobile={isHomePage && serviceCtaVisible}
                />
              )}
              <Routes>
                <Route
                  path="/"
                  element={
                    <Home
                      onThemeChange={setHomeInverted}
                      onServiceCtaVisibilityChange={setServiceCtaVisible}
                    />
                  }
                />
                <Route path="/work" element={<Work />} />
                <Route path="/studio" element={<Studio />} />
                <Route path="/capabilities" element={<Capabilities />} />
                <Route
                  path="/capabilities/:slug"
                  element={<CapabilityDetail />}
                />
                <Route path="/services/:slug" element={<ServiceDetail />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/insights/:slug" element={<InsightArticle />} />
                <Route path="/contact" element={<ContactSection />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/startaproject" element={<StartAProject />} />
                <Route path="/work/:slug" element={<CaseStudy />} />

                {/*Project Component*/}
                <Route path="/call-page" element={<CallPage />} />
                <Route
                  path="/projectbriefform"
                  element={<ProjectBriefForm />}
                />
                <Route
                  path="/booking-call-form"
                  element={<BookingCallForm />}
                />
                {/*footer components*/}
                <Route path="/branding" element={<Branding />} />
                <Route
                  path="/branding/logo-creation"
                  element={<LogoCreation />}
                />
                <Route
                  path="/branding/visual-identity"
                  element={<VisualIdentity />}
                />
                <Route
                  path="/branding/brand-systems"
                  element={<BrandSystems />}
                />
                <Route path="/branding/rebranding" element={<Rebranding />} />
                <Route
                  path="/branding/art-direction"
                  element={<ArtDirection />}
                />
                <Route path="/branding/positioning" element={<Positioning />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <ConsentBanner />
            {isHomePage && showFooter && (
              <div aria-hidden="true" className="h-[100dvh]" />
            )}
            {showFooter && (
              <Footer
                inverted={false}
                fixed={isHomePage}
                revealRef={isHomePage ? mainRef : null}
              />
            )}
          </div>
        </>
      </CurtainNavigationProvider>
    </SmoothScroll>
  );
}

export default App;
