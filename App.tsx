
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import type { GenerateImageParams, GeneratedImage, EditImageParams, BrandKit, ShopifyAnalysisResult, GenerateCaptionParams } from './types.js';
import { editImage, generateCaption, removeBackground, removeBackgroundPro } from './services/geminiService.js';
import { userService, UserProfileData } from './services/userService.js';
import { designService } from './services/designService.js'; 
import { AppMode, AspectRatio, View } from './types.js';
import { INITIAL_GENERATE_PARAMS } from './constants.js';
import { getActionLabel } from './utils/helpers.js';
import { getModeDefaults } from './utils/configLogic.js'; 
import { CreativeModal } from './components/CreativeModal.js';
import { Toast } from './components/ui/Toast.js';
import { useNetworkStatus } from './hooks/useNetworkStatus.js';
import { useAuth } from './contexts/AuthContext.js';
import { useDesigns } from './contexts/DesignsContext.js';
import { useCreativeSession } from './hooks/useCreativeSession.js';
import { useAppData } from './hooks/useAppData.js';
import { ModalProvider, useModals } from './contexts/ModalContext.js';
import { GlobalModals } from './components/GlobalModals.js';
import { AppMainView } from './components/AppMainView.js';
import { Layout } from './components/Layout.js';
import { Spinner } from './components/ui/Spinner.js';
import { SplashScreen } from './components/SplashScreen.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';

import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LandingPage } from './src/landing/LandingPage.js';
import { LoginPage } from './components/LoginPage.js';
import { SignupPage } from './components/SignupPage.js';

// Retry helper for dynamic imports to prevent chunk load errors during dev server re-bundling
function lazyWithRetry<P = {}>(
  componentImport: () => Promise<any>
): React.LazyExoticComponent<React.ComponentType<P>> {
  return React.lazy(async () => {
    try {
      const component = await componentImport();
      sessionStorage.removeItem('zeperai_lazy_retry');
      return component && component.default
        ? { default: component.default }
        : { default: component ? Object.values(component)[0] : null };
    } catch (error) {
      const pageHasAlreadyBeenReloaded = sessionStorage.getItem('zeperai_lazy_retry');
      if (!pageHasAlreadyBeenReloaded) {
        sessionStorage.setItem('zeperai_lazy_retry', 'true');
        window.location.reload();
      }
      throw error;
    }
  });
}

// Lazy load secondary routes & admin suite to drastically reduce initial landing bundle size
const AdminDashboard = lazyWithRetry<any>(() => import('./components/admin/AdminDashboard.js'));
const AdminLoginPage = lazyWithRetry<any>(() => import('./components/admin/AdminLoginPage.js'));
const BackgroundRemoverLandingPage = lazyWithRetry<any>(() => import('./src/landing/BackgroundRemoverLandingPage.js'));
const NicheBackgroundRemoverPage = lazyWithRetry<any>(() => import('./src/landing/NicheBackgroundRemoverPage.js'));
const ToolsHubPage = lazyWithRetry(() => import('./src/landing/ToolsHubPage.js'));
const RoasRtoCalculatorPage = lazyWithRetry(() => import('./src/landing/RoasRtoCalculatorPage.js'));
const CreativeFatigueCalculatorPage = lazyWithRetry(() => import('./src/landing/CreativeFatigueCalculatorPage.js'));
const QuickCommerceCalculatorPage = lazyWithRetry(() => import('./src/landing/QuickCommerceCalculatorPage.js'));
const PrivacyPolicyPage = lazyWithRetry(() => import('./src/landing/PrivacyPolicyPage.js'));
const TermsPage = lazyWithRetry(() => import('./src/landing/TermsPage.js'));
const CookiePolicyPage = lazyWithRetry(() => import('./src/landing/CookiePolicyPage.js'));
const PricingPage = lazyWithRetry(() => import('./src/landing/PricingPage.js'));
const AboutUsPage = lazyWithRetry(() => import('./src/landing/AboutUsPage.js'));
const ContactPage = lazyWithRetry(() => import('./src/landing/ContactPage.js'));

const dataURLToParts = (dataURL: string) => {
    const parts = dataURL.split(',');
    const data = parts[1];
    const mimeType = parts[0].split(':')[1].split(';')[0];
    return { data, mimeType };
};

// Internal App Component that uses the ModalContext
const AppInternal: React.FC = () => {
  const isOnline = useNetworkStatus();
  const { user, signOut, isLoading: isAuthLoading, setUser: setUserProfile } = useAuth();
  const { designs, updateDesign } = useDesigns();
  const modals = useModals();
  const appData = useAppData();
  
  // UI State
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const [showSplash, setShowSplash] = useState(() => {
    return typeof window !== 'undefined' && window.location.pathname === '/';
  });
  const [currentView, setCurrentView] = useState<View>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      if (p === '/campaign-studio' || p.startsWith('/campaigns')) {
        return View.CampaignStudio;
      }
    }
    return View.Dashboard;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    const p = location.pathname;
    if (p === '/campaign-studio' || p.startsWith('/campaigns')) {
      setCurrentView(View.CampaignStudio);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!isHomePage) {
      setShowSplash(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [isHomePage]);
  
  // Dashboard Floating Input State
  const [floatingPrompt, setFloatingPrompt] = useState('');
  const [floatingImageFile, setFloatingImageFile] = useState<File | null>(null);
  const [floatingImagePreview, setFloatingImagePreview] = useState<string | null>(null);
  const [floatingMode, setFloatingMode] = useState<AppMode>(AppMode.Influencer);
  const floatingImageInputRef = useRef<HTMLInputElement>(null);

  // Creative Workflow State
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editingImage, setEditingImage] = useState<GeneratedImage | null>(null);
  const [editModalInitialTab, setEditModalInitialTab] = useState<'inpaint' | 'crop' | 'background' | 'element'>('inpaint');
  const [zoomedImage, setZoomedImage] = useState<GeneratedImage | null>(null);
  const [abTestModalImage, setAbTestModalImage] = useState<GeneratedImage | null>(null);
  const [generatingCaptionImageId, setGeneratingCaptionImageId] = useState<string | null>(null);
  const [storyboardSourceImage, setStoryboardSourceImage] = useState<GeneratedImage | null>(null);

  // Free Usage Tracking
  const [freeGenerationsUsed, setFreeGenerationsUsed] = useState(() => {
      const saved = localStorage.getItem('krackx_free_usage');
      return saved ? parseInt(saved, 10) : 0;
  });

  // Other Data State
  const [inspirationItems, setInspirationItems] = useState<any[]>([]);
  const [isInspirationLoaded, setIsInspirationLoaded] = useState(false);
  const [shopifyReport, setShopifyReport] = useState<ShopifyAnalysisResult | null>(null);
  const [isShopifyReportLoaded, setIsShopifyReportLoaded] = useState(false);

  const userTier = (user?.tier as any) || 'Free';

  // Global Toast Event Listener
  useEffect(() => {
    const handleAppToast = (e: any) => {
      if (e.detail?.message) {
        const rawMsg = e.detail.message;
        const safeMsg = typeof rawMsg === 'string'
          ? rawMsg
          : typeof rawMsg === 'object' && rawMsg !== null
            ? rawMsg.message || rawMsg.error || JSON.stringify(rawMsg)
            : String(rawMsg || '');
        setToast({
          message: safeMsg,
          type: e.detail.type || 'error'
        });
      }
    };
    window.addEventListener('app-toast', handleAppToast);
    return () => window.removeEventListener('app-toast', handleAppToast);
  }, []);

  // Credit Logic Wrapper
  const handleCheckCredits = useCallback((cost: number) => {
      const success = appData.checkAndDeductCredits(cost, false);
      if (!success) {
          const isPaid = (userTier && userTier !== 'Free') || (user?.tier && user.tier !== 'Free');
          const message = isPaid
            ? `You're out of credits! Required: ${cost}, available: ${appData.credits}. Buy a credit pack or upgrade.`
            : "You've reached your free trial limit. Start Pro to unlock 120 monthly credits & all studios!";
          setToast({ message, type: 'error' });
          modals.openPricing();
      }
      return success;
  }, [appData, modals, userTier, user]);


  const handleRefundCredits = useCallback((amount: number) => {
      appData.refundCredits(amount, false);
  }, [appData]);

  // --- USE CREATIVE SESSION ---
  const creative = useCreativeSession(userTier, freeGenerationsUsed, setFreeGenerationsUsed, handleCheckCredits, handleRefundCredits);

  const handleGenerateWrapper = useCallback(async (currentParams: GenerateImageParams) => {
      setCurrentView(View.Dashboard); 
      
      let modelSeedUrl: string | undefined = undefined;
      if (currentParams.modelSourceOption === 'existing' && currentParams.modelSeedId) {
          const model = appData.savedModels.find(m => m.id === currentParams.modelSeedId);
          if (model && model.thumbnail_url) {
              modelSeedUrl = model.thumbnail_url;
          }
      }

      const results = await creative.handleGenerate(currentParams, appData.brandKit, undefined, modelSeedUrl);
      
      if (results && results.length > 0 && currentParams.saveModel) {
          const firstImage = results[0];
          const modelName = `Model #${Math.floor(1000 + Math.random() * 9000)}`;
          try {
              const newModels = await userService.saveModel(modelName, firstImage.imageUrl, appData.savedModels);
              appData.setSavedModels(newModels);
              setToast({ message: `Saved AI Model as "${modelName}"!`, type: 'success' });
          } catch (err: any) {
              setToast({ message: "Failed to save model.", type: 'error' });
          }
      }
  }, [creative, appData.brandKit, appData.savedModels, appData.setSavedModels]);

  // --- HANDLERS ---

  const handleLogout = useCallback(async () => {
      setIsSidebarOpen(false);
      await signOut();
      setCurrentView(View.Dashboard);
      setToast({ message: "Logged out successfully", type: 'success' });
  }, [signOut]);

  const handleUpdateProfile = useCallback(async (newProfileData: Partial<UserProfileData>) => {
      if (!user) return;
      setUserProfile(prev => prev ? ({ ...prev, ...newProfileData }) : null);
      modals.closeProfileEdit();
      try {
          await userService.updateUserProfile(newProfileData);
          setToast({ message: "Profile updated successfully", type: 'success' });
      } catch (e) {
          setToast({ message: "Failed to save profile changes", type: 'error' });
      }
  }, [user, setUserProfile, modals]);

  const handleSaveBrandKit = useCallback((kit: BrandKit) => {
      appData.setBrandKit(kit);
      modals.closeBrandKit();
      setToast({ message: "Brand identity saved!", type: 'success' });
  }, [appData, modals]);

  const handleRemix = useCallback((item: any) => {
      let remixParams: Partial<GenerateImageParams> = {};
      if ('remixParams' in item) {
          creative.setLastActiveMode(item.appMode);
          remixParams = item.remixParams;
          creative.setParams(prev => ({ 
              ...INITIAL_GENERATE_PARAMS, 
              ...getModeDefaults(item.appMode, INITIAL_GENERATE_PARAMS), 
              ...remixParams, 
              appMode: item.appMode 
          }));
          creative.setActiveMode(item.appMode);
          setToast({ message: "Style settings applied! Upload your product to continue.", type: 'success' });
      } else {
          handleRemixDesign(item);
          return;
      }
      setCurrentView(View.Dashboard);
  }, [creative]);

  const handleRemixDesign = useCallback(async (image: GeneratedImage) => {
      let fullImage = image;
      // Defensive check: Ensure params exists before accessing keys
      if (!image.params || Object.keys(image.params).length === 0) {
          const detailed = await designService.getDesignDetails(image.id);
          if (!detailed) { setToast({ message: "Could not load design details.", type: 'error' }); return; }
          fullImage = detailed;
      }
      try {
          const response = await fetch(fullImage.imageUrl);
          const blob = await response.blob();
          const referenceFile = new File([blob], "remix-reference.png", { type: "image/png" });
          creative.setActiveMode(AppMode.Remix);
          creative.setRemixReferenceImagePreview(fullImage.imageUrl);
          creative.setParams(prev => ({ ...INITIAL_GENERATE_PARAMS, appMode: AppMode.Remix, productDescription: fullImage.params?.productDescription || '', remixReferenceImage: referenceFile }));
          setCurrentView(View.Dashboard);
      } catch (e) {
          setToast({ message: "Failed to load design.", type: 'error' });
      }
  }, [creative]);

  const handleStartEdit = useCallback(async (image?: GeneratedImage, tab: 'inpaint' | 'crop' | 'background' = 'inpaint') => {
      // Defensive check: Ensure image exists and params are valid
      if (image && (!image.params || Object.keys(image.params).length === 0)) {
          const detailed = await designService.getDesignDetails(image.id);
          if (!detailed) { setToast({ message: "Could not load details.", type: 'error' }); return; }
          updateDesign(detailed);
          setEditingImage(detailed);
      } else {
          setEditingImage(image || { id: `edit-placeholder-${Date.now()}`, imageUrl: '', caption: '', hashtags: '', aspectRatio: '1:1', timestamp: Date.now(), params: INITIAL_GENERATE_PARAMS });
      }
      setEditModalInitialTab(tab);
  }, [updateDesign]);

  const handleApplyEdit = useCallback(async (editParams: EditImageParams) => {
      if (!handleCheckCredits(1)) return;
      setIsEditing(true); 
      try {
          const result = await editImage(editParams);
          if (editingImage) setEditingImage({ ...editingImage, imageUrl: result.imageUrl });
      } catch (e) {
          handleRefundCredits(1); 
          setToast({ message: "Edit failed", type: 'error' });
      } finally {
          setIsEditing(false);
      }
  }, [editingImage, handleCheckCredits, handleRefundCredits]);

  const handleImageUpdate = useCallback((id: string, newUrl: string) => {
      if (editingImage && editingImage.id === id) {
          setEditingImage({ ...editingImage, imageUrl: newUrl });
      }
      creative.setGeneratedImages(prev => prev.map(img => img.id === id ? { ...img, imageUrl: newUrl } : img));
      updateDesign({ id, imageUrl: newUrl } as any);
  }, [editingImage, creative.setGeneratedImages, updateDesign]);

  const handleUpdateParams = useCallback((id: string, newParams: Partial<GenerateImageParams>) => {
      if (editingImage && editingImage.id === id) {
          setEditingImage(prev => prev ? ({ ...prev, params: { ...prev.params, ...newParams } }) : null);
      }
      creative.setGeneratedImages(prev => prev.map(img => img.id === id ? { ...img, params: { ...img.params, ...newParams } } : img));
      updateDesign({ id, params: newParams } as any);
  }, [editingImage, creative.setGeneratedImages, updateDesign]);

  const handleRemoveBackgroundAction = useCallback(async () => {
    if (!editingImage) return;
    setIsEditing(true);
    try {
        const { removeBackgroundClientSide } = await import('./services/bgRemovalService.js');
        const newUrl = await removeBackgroundClientSide(editingImage.imageUrl);
        setEditingImage(prev => prev ? ({ ...prev, imageUrl: newUrl }) : null);
        setToast({ message: "Background removed successfully!", type: 'success' });
    } catch (e: any) {
        setToast({ message: "Background removal failed: " + (e.message || "Unknown error"), type: 'error' });
        console.error("Local BG removal error:", e);
    } finally {
        setIsEditing(false);
    }
  }, [editingImage]);

  const handleRemoveBackgroundProAction = useCallback(async () => {
    if (!editingImage) return;
    if (!handleCheckCredits(2)) return; // Pro costs 2 credits
    setIsEditing(true);
    try {
        let params: { imageUrl?: string, imageBase64?: string } = {};
        if (editingImage.imageUrl.startsWith('data:')) {
            const { data } = dataURLToParts(editingImage.imageUrl);
            params.imageBase64 = data;
        } else {
            params.imageUrl = editingImage.imageUrl;
        }
        
        const result = await removeBackgroundPro(params);
        setEditingImage(prev => prev ? ({ ...prev, imageUrl: result.imageUrl }) : null);
        setToast({ message: "Background removed successfully!", type: 'success' });
    } catch (e: any) {
        handleRefundCredits(2);
        setToast({ message: e.message || "Background removal failed", type: 'error' });
    } finally {
        setIsEditing(false);
    }
  }, [editingImage, handleCheckCredits, handleRefundCredits]);

  const handleGenerateCaption = useCallback(async (imageId: string, captionParams: Omit<GenerateCaptionParams, 'imageUrl' | 'existingCaption'>) => {
    const imageToCaption = creative.generatedImages.find(img => img.id === imageId) || designs.find(d => d.id === imageId);
    if (!imageToCaption) return;
    
    // Credit Check for Caption
    if (!handleCheckCredits(1)) return;

    setGeneratingCaptionImageId(imageId);
    try {
      const result = await generateCaption({ imageUrl: imageToCaption.imageUrl, ...captionParams }, appData.brandKit);
      creative.setGeneratedImages(prev => prev.map(img => img.id === imageId ? { ...img, caption: result.caption, hashtags: result.hashtags || '' } : img));
      updateDesign({ ...imageToCaption, caption: result.caption, hashtags: result.hashtags || '' });
    } catch(err: any) {
      handleRefundCredits(1);
      setToast({ message: `Caption generation failed`, type: 'error' });
    } finally {
      setGeneratingCaptionImageId(null);
    }
  }, [creative.generatedImages, designs, appData.brandKit, updateDesign, creative.setGeneratedImages, handleCheckCredits, handleRefundCredits]);

  // Floating Bar Handlers
  const handleFloatingGenerate = useCallback(() => {
    const floatingParams: GenerateImageParams = {
        ...INITIAL_GENERATE_PARAMS,
        appMode: floatingMode,
        productDescription: floatingPrompt,
        frontProductImage: floatingImageFile || undefined,
        aspectRatios: [AspectRatio.PortraitPost]
    };
    creative.handleGenerate(floatingParams, appData.brandKit, floatingImagePreview || undefined);
    setFloatingPrompt('');
    setFloatingImageFile(null);
    setFloatingImagePreview(null);
  }, [floatingMode, floatingPrompt, floatingImageFile, creative.handleGenerate, floatingImagePreview, appData.brandKit]);

  const handleFloatingImageFileChange = useCallback(async (file: File | null) => {
    setFloatingImageFile(file);
    if (file) setFloatingImagePreview(URL.createObjectURL(file));
    else setFloatingImagePreview(null);
  }, []);
  
  const handleTriggerFloatingUpload = useCallback(() => floatingImageInputRef.current?.click(), []);

  const handleInternalImageDrop = useCallback((image: GeneratedImage, targetMode?: AppMode) => {
      if (targetMode) {
        creative.setActiveMode(targetMode);
        fetch(image.imageUrl).then(res => res.blob()).then(blob => {
            const file = new File([blob], "dropped-image.png", { type: blob.type });
            creative.handleFileChange(file, 'frontProductImage', creative.setFrontProductImagePreview, { maxWidth: 1024, maxHeight: 1024 });
        });
      }
  }, [creative]);

  const handleGenerateAdFromShopify = useCallback((_productName: string) => {
      setToast({ message: "Ad Creative generator is currently inactive.", type: 'error' });
  }, []);

  const handleSaveModel = useCallback(async (image: GeneratedImage) => {
      const modelName = `Model #${Math.floor(1000 + Math.random() * 9000)}`;
      try {
          const newModels = await userService.saveModel(modelName, image.imageUrl, appData.savedModels);
          appData.setSavedModels(newModels);
          setToast({ message: `Saved as "${modelName}"!`, type: 'success' });
      } catch (err: any) {
          setToast({ message: "Failed to save model.", type: 'error' });
      }
  }, [appData.savedModels]);

  const recentActivity = useMemo(() => {
    return designs.slice(0, 12).map(img => ({
        id: img.id,
        user: user?.name || 'Guest',
        action: getActionLabel(img.params?.appMode || AppMode.Product), 
        imageUrl: img.thumbnailUrl || img.imageUrl,
        timestamp: img.timestamp
    }));
  }, [designs, user]);

  useEffect(() => {
      if (creative.error) {
          setToast({ message: creative.error, type: 'error' });
          creative.setError(null);
      }
  }, [creative.error, creative.setError]);

  const handleGenerateVariants = useCallback((field: 'modelPersona' | 'poseSuggestion') => {
      if (field === 'modelPersona') {
          import('./constants.js').then(({ MODEL_PERSONA_OPTIONS }) => {
              const groups = Object.keys(MODEL_PERSONA_OPTIONS).filter(g => g !== '✨ AI Suggested');
              const randomGroup = groups[Math.floor(Math.random() * groups.length)];
              const options = MODEL_PERSONA_OPTIONS[randomGroup];
              const randomOption = options[Math.floor(Math.random() * options.length)];
              creative.setParams(prev => ({ ...prev, modelPersona: randomOption }));
              setToast({ message: `AI selected persona: ${randomOption}`, type: 'success' });
          });
      } else {
          setToast({ message: `Variant generation for ${field} coming soon!`, type: 'success' });
      }
  }, [creative.setParams]);

  if (isHomePage && !user && (isAuthLoading || showSplash)) {
      return <SplashScreen durationMs={2200} />;
  }

  const isStoryboardResult = !!creative.params.storyboardScenes && creative.params.storyboardScenes.length > 0;

  const getReturnPath = () => {
    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get('returnTo');
    if (returnTo && returnTo.startsWith('/')) {
      return returnTo;
    }
    return '/dashboard';
  };

  const authenticatedAppElement = (
    <>
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
      {!user ? (
        <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />
      ) : (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <Layout
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          currentView={currentView}
          onSetView={setCurrentView}
          onSelectMode={creative.handleSelectMode}
          onStartImageEdit={() => handleStartEdit(undefined, 'background')}
          onOpenContentGenerator={modals.openContentGenerator}
          onOpenSupport={modals.openSupport}
          onOpenBrandKit={modals.openBrandKit}
          onSetTier={(tier) => setUserProfile(prev => prev ? ({ ...prev, tier: tier as 'Free' | 'PayAsYouGo' }) : null)}
          user={user as any}
          onLogout={handleLogout}
          onInternalImageDrop={handleInternalImageDrop}
          onShowDevMessage={(f) => setToast({ message: `${f} is in development phase. We will notify you when it's live!`, type: 'success' })}
      >
          <AppMainView 
              currentView={currentView}
              generatedImages={creative.generatedImages}
              isLoading={creative.isLoading}
              error={creative.error}
              params={creative.params}
              frontProductImagePreview={creative.frontProductImagePreview}
              
              onSelectMode={creative.handleSelectMode}
              onStartEdit={handleStartEdit}
              onReturnToSettings={() => { creative.setGeneratedImages([]); creative.setActiveMode(creative.lastActiveMode); }}
              onSetStoryboardSource={setStoryboardSourceImage}
              onSetZoomedImage={setZoomedImage}
              onGenerateCaption={handleGenerateCaption}
              generatingCaptionImageId={generatingCaptionImageId}
              onOpenABTestModal={(img) => setAbTestModalImage(img)}
              onSaveModel={handleSaveModel}
              
              onOpenFeedbackModal={modals.openFeedback}
              onOpenPricingModal={modals.openPricing}
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              user={user}
              floatingPrompt={floatingPrompt}
              setFloatingPrompt={setFloatingPrompt}
              floatingImagePreview={floatingImagePreview}
              onFloatingGenerate={handleFloatingGenerate}
              onRemoveFloatingImage={() => handleFloatingImageFileChange(null)}
              onTriggerFloatingUpload={handleTriggerFloatingUpload}
              onOpenContentGenerator={modals.openContentGenerator}
              userTier={userTier}
              onInternalImageDrop={handleInternalImageDrop}
              onFloatingImageDrop={handleFloatingImageFileChange}
              floatingMode={floatingMode}
              setFloatingMode={setFloatingMode}
              isStoryBoardResult={isStoryboardResult}
              onShowDevMessage={(f) => setToast({ message: `${f} is in development phase. We will notify you when it's live!`, type: 'success' })}

              onSetView={setCurrentView}
              shopifyReport={shopifyReport}
              isShopifyReportLoaded={isShopifyReportLoaded}
              onReportUpdate={(r) => { setShopifyReport(r); if(r) setIsShopifyReportLoaded(true); }}
              onGenerateAdFromShopify={handleGenerateAdFromShopify}
              onDeductCredits={handleCheckCredits} // Pass credit handler
              onRefundCredits={handleRefundCredits}

              onRemix={handleRemix}
              inspirationItems={inspirationItems}
              isInspirationLoaded={isInspirationLoaded}
              onItemsLoaded={setInspirationItems}

              credits={appData.credits}
              onOpenProfileEdit={modals.openProfileEdit}
              recentActivity={recentActivity}
              brandKit={appData.brandKit}
              onGenerate={handleGenerateWrapper}
          />
      </Layout>

      {creative.activeMode && (
          <CreativeModal
              key={creative.activeMode} 
              mode={creative.activeMode}
              onClose={() => creative.setActiveMode(null)}
              params={creative.params}
              onParamsChange={creative.setParams}
              onGenerate={handleGenerateWrapper}
              isLoading={creative.isLoading}
              onFileChange={creative.handleFileChange}
              frontProductImagePreview={creative.frontProductImagePreview}
              setFrontProductImagePreview={creative.setFrontProductImagePreview}
              bulkImagePreviews={creative.bulkImagePreviews}
              onBulkFilesChange={creative.handleBulkFilesChange}
              onRemoveBulkImage={creative.handleRemoveBulkImage}
              remixReferenceImagePreview={creative.remixReferenceImagePreview}
              setRemixReferenceImagePreview={creative.setRemixReferenceImagePreview}
              remixProductImagePreview={creative.remixProductImagePreview}
              setRemixProductImagePreview={creative.setRemixProductImagePreview}
              onGenerateVariants={handleGenerateVariants}
              storyboardSourceImage={storyboardSourceImage}
              onClearStoryboardSource={() => setStoryboardSourceImage(null)}
              userTier={userTier}
              onOpenPricingModal={modals.openPricing}
              freeGenerationsUsed={freeGenerationsUsed}
              savedModels={appData.savedModels}
              onReset={creative.handleResetParams}
              brandKit={appData.brandKit}
              credits={appData.credits}
              onDeductCredits={handleCheckCredits}
          />
      )}
      
      <GlobalModals 
          editingImage={editingImage}
          isEditing={isEditing}
          editModalInitialTab={editModalInitialTab}
          onCloseEdit={() => setEditingImage(null)}
          onApplyEdit={handleApplyEdit}
          onRemoveBackground={handleRemoveBackgroundAction}
          onRemoveBackgroundPro={handleRemoveBackgroundProAction}
          onImageUpdate={handleImageUpdate}
          onUpdateParams={handleUpdateParams}

          zoomedImage={zoomedImage}
          onCloseZoom={() => setZoomedImage(null)}

          isContentGeneratorModalOpen={modals.isContentGeneratorOpen}
          onCloseContentGenerator={modals.closeContentGenerator}
          onDeductCredits={handleCheckCredits}
          onRefundCredits={handleRefundCredits}
          userId={user?.id}
          credits={appData.credits}

          isBrandKitModalOpen={modals.isBrandKitOpen}
          onCloseBrandKit={modals.closeBrandKit}
          onSaveBrandKit={handleSaveBrandKit}
          brandKit={appData.brandKit}

          isFeedbackModalOpen={modals.isFeedbackOpen}
          onCloseFeedback={modals.closeFeedback}

          isPricingModalOpen={modals.isPricingOpen}
          onClosePricing={modals.closePricing}


          isSupportModalOpen={modals.isSupportOpen}
          onCloseSupport={modals.closeSupport}

          isProfileEditModalOpen={modals.isProfileEditOpen}
          onCloseProfileEdit={modals.closeProfileEdit}
          user={user}
          onUpdateProfile={handleUpdateProfile}

          abTestModalImage={abTestModalImage}
          onCloseABTest={() => setAbTestModalImage(null)}
          
          onGenerate={handleGenerateWrapper}
          isGenerating={creative.isLoading}
          userTier={user?.tier || userTier}
          onOpenPricingModal={modals.openPricing}
      />
    </>
      )}
    </>
  );

  return (
    <React.Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner className="w-8 h-8 text-[#4452FB]" />
      </div>
    }>
    <Routes>
      <Route path="/" element={!user ? <LandingPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/cookies" element={<CookiePolicyPage />} />
      <Route path="/cookie-policy" element={<Navigate to="/cookies" replace />} />
      <Route path="/legal/cookie-policy" element={<Navigate to="/cookies" replace />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/tools" element={<ToolsHubPage />} />
      <Route path="/tools/roas-rto-calculator" element={<RoasRtoCalculatorPage />} />
      <Route path="/tools/meta-creative-fatigue" element={<CreativeFatigueCalculatorPage />} />
      <Route path="/tools/quick-commerce-margin-calculator" element={<QuickCommerceCalculatorPage />} />
      <Route path="/roas-rto-calculator" element={<Navigate to="/tools/roas-rto-calculator" replace />} />
      <Route path="/meta-creative-fatigue" element={<Navigate to="/tools/meta-creative-fatigue" replace />} />
      <Route path="/quick-commerce-margin-calculator" element={<Navigate to="/tools/quick-commerce-margin-calculator" replace />} />
      <Route path="/tools/background-remover" element={<BackgroundRemoverLandingPage user={user} onDeductCredits={handleCheckCredits} onRefundCredits={handleRefundCredits} />} />
      <Route path="/tools/remove-background-for/:slug" element={<NicheBackgroundRemoverPage user={user} onDeductCredits={handleCheckCredits} onRefundCredits={handleRefundCredits} />} />
      <Route path="/tools/:slug" element={<NicheBackgroundRemoverPage user={user} onDeductCredits={handleCheckCredits} onRefundCredits={handleRefundCredits} />} />
      <Route path="/background-remover" element={<Navigate to="/tools/background-remover" replace />} />
      <Route path="/background-remove" element={<Navigate to="/tools/background-remover" replace />} />
      <Route path="/tools/background-remove" element={<Navigate to="/tools/background-remover" replace />} />
      <Route path="/tools/local-seo-audit" element={<Navigate to="/" replace />} />
      <Route path="/local-seo-audit" element={<Navigate to="/" replace />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/blog" element={<Navigate to="/" replace />} />
      <Route path="/blog/*" element={<Navigate to="/" replace />} />
      <Route path="/login" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>{!user ? <LoginPage onLoginSuccess={(session) => setUserProfile(session.user)} /> : <Navigate to={getReturnPath()} replace />}</>} />
      <Route path="/signup" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>{!user ? <SignupPage onLoginSuccess={(session) => setUserProfile(session.user)} /> : <Navigate to={getReturnPath()} replace />}</>} />
      <Route path="/dashboard" element={authenticatedAppElement} />
      <Route path="/campaign-studio" element={authenticatedAppElement} />
      <Route path="/campaigns" element={authenticatedAppElement} />
      <Route path="/campaigns/*" element={authenticatedAppElement} />
      <Route path="/admin-login" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminLoginPage /></>} />
      <Route path="/admin/login" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminLoginPage /></>} />
      <Route path="/admin-portal" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminDashboard /></>} />
      <Route path="/admin/portal" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminDashboard /></>} />
      <Route path="/admin/dashboard" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminDashboard /></>} />
      <Route path="/admin-dashboard" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminDashboard /></>} />
      <Route path="/admin" element={<><Helmet><meta name="robots" content="noindex,nofollow" /></Helmet><AdminDashboard /></>} />
      <Route path="*" element={
        <>
          <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
          <main className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
            <section className="max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-stone-500">ZeperAI</p>
              <h1 className="mt-4 text-4xl font-bold text-zinc-900">Page not found</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">This page may have moved or the link may be outdated.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a href="/" className="rounded-xl bg-zinc-900 px-5 py-3 text-sm font-bold text-white">Homepage</a>
                <a href="/tools" className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-bold text-zinc-900">Explore tools</a>
              </div>
            </section>
          </main>
        </>
      } />
    </Routes>
    </React.Suspense>
  );
};

const App: React.FC = () => {
    return (
        <ErrorBoundary>
            <ModalProvider>
                <AppInternal />
            </ModalProvider>
        </ErrorBoundary>
    );
};

export default App;
