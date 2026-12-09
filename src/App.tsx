import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  onSnapshot
} from 'firebase/firestore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { MyOrdersModal } from './components/MyOrdersModal';
import { OrderModal } from './components/OrderModal';
import { OwnerPanelModal } from './components/OwnerPanelModal';
import { OwnerPinModal } from './components/OwnerPinModal';
import { ReceiptLightboxModal } from './components/ReceiptLightboxModal';
import { StoreView } from './components/StoreView';
import { ToastContainer } from './components/ToastContainer';
import { DEFAULT_CONFIG, OWNER_EMAIL } from './constants';
import {
  OperationType,
  auth,
  clampString,
  db,
  facebookProvider,
  getFirebaseErrorMessage,
  googleProvider,
  handleFirestoreError
} from './firebase';
import type {
  AuthActionType,
  AuthProviderName,
  GameKey,
  GameTitle,
  OrderStatus,
  PackageItem,
  StoreConfig,
  ToastItem,
  TopUpOrder,
  UserActivity,
  UserSession
} from './types';

function detectProviderName(providerIds: string[]): AuthProviderName {
  if (providerIds.includes('google.com')) return 'Gmail';
  if (providerIds.includes('facebook.com')) return 'Facebook';
  return 'Email/Password';
}

function StorefrontApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_CONFIG);
  const [myOrders, setMyOrders] = useState<TopUpOrder[]>([]);
  const [ownerOrders, setOwnerOrders] = useState<TopUpOrder[]>([]);
  const [ownerUsers, setOwnerUsers] = useState<UserActivity[]>([]);

  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isOrderBusy, setIsOrderBusy] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const [selectedOrderTarget, setSelectedOrderTarget] = useState<{
    gameTitle: GameTitle;
    pkg: PackageItem;
  } | null>(null);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isOwnerPinOpen, setIsOwnerPinOpen] = useState(false);
  const [isOwnerPanelOpen, setIsOwnerPanelOpen] = useState(false);
  const [pendingOwnerOpenAfterSignIn, setPendingOwnerOpenAfterSignIn] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const pushToast = useCallback(
    (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isOwner =
    Boolean(user) &&
    user!.email.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
    user!.emailVerified;

  // Load Store Config once on boot
  useEffect(() => {
    let active = true;
    const loadConfig = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'storeConfig'));
        if (active && snap.exists()) {
          setStoreConfig({ ...DEFAULT_CONFIG, ...(snap.data() as Partial<StoreConfig>) });
        }
      } catch (err) {
        // Public config read fallback to DEFAULT_CONFIG if not yet created
        console.warn('Store config load notice:', err);
      }
    };
    void loadConfig();
    return () => {
      active = false;
    };
  }, []);

  // Keep document title synced with dynamic storeConfig
  useEffect(() => {
    document.title = storeConfig.siteName;
  }, [storeConfig.siteName]);

  // Escape key closes active modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxImage) {
          setLightboxImage(null);
        } else if (selectedOrderTarget) {
          setSelectedOrderTarget(null);
        } else if (isMyOrdersOpen) {
          setIsMyOrdersOpen(false);
        } else if (isOwnerPinOpen) {
          setIsOwnerPinOpen(false);
        } else if (isOwnerPanelOpen) {
          setIsOwnerPanelOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage, selectedOrderTarget, isMyOrdersOpen, isOwnerPinOpen, isOwnerPanelOpen]);

  const recordUserActivity = useCallback(
    async (
      session: UserSession,
      providerName: AuthProviderName,
      actionType: AuthActionType
    ) => {
      if (!session.emailVerified) return;
      const nowStr = new Date().toLocaleString('ne-NP', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
      const payload = {
        uid: clampString(session.uid, 128),
        name: clampString(session.name, 100) || 'Player',
        email: clampString(session.email, 254) || 'user@gmail.com',
        provider: providerName,
        lastAction: actionType,
        lastLoginAt: clampString(nowStr, 80) || new Date().toISOString().slice(0, 80),
        lastLoginMs: Date.now(),
        updatedAt: serverTimestamp()
      };
      const userRef = doc(db, 'users', session.uid);
      try {
        if (auth.currentUser) {
          await auth.currentUser.getIdToken();
        }
        const existingSnap = await getDoc(userRef);
        if (!existingSnap.exists()) {
          await setDoc(userRef, payload);
        } else {
          await updateDoc(userRef, {
            name: payload.name,
            email: payload.email,
            provider: payload.provider,
            lastAction: payload.lastAction,
            lastLoginAt: payload.lastLoginAt,
            lastLoginMs: payload.lastLoginMs,
            updatedAt: serverTimestamp()
          });
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${session.uid}`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    },
    []
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const providerIds = fbUser.providerData.map((p) => p.providerId);
        const session: UserSession = {
          uid: fbUser.uid,
          name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Player'),
          email: fbUser.email || 'user@gmail.com',
          emailVerified: fbUser.emailVerified,
          provider: detectProviderName(providerIds)
        };
        setUser(session);
        setAuthReady(true);

        if (
          pendingOwnerOpenAfterSignIn &&
          session.email.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
          session.emailVerified
        ) {
          setPendingOwnerOpenAfterSignIn(false);
          setIsOwnerPinOpen(false);
          setIsOwnerPanelOpen(true);
        }
      } else {
        setUser(null);
        setMyOrders([]);
        setOwnerOrders([]);
        setOwnerUsers([]);
        setAuthReady(true);
      }
    });
    return unsub;
  }, [pendingOwnerOpenAfterSignIn]);

  // Customer My Orders live subscription (gated on authReady + uid)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = 'orders';
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ docId: d.id, ...(d.data() as Omit<TopUpOrder, 'docId'>) }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setMyOrders(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );
    return unsub;
  }, [authReady, uid]);

  // Owner Panel live subscriptions (only active when Owner Panel is open & user is verified Owner)
  useEffect(() => {
    if (!authReady || !isOwner || !isOwnerPanelOpen) return;

    const ordersPath = 'orders';
    const ordersQuery = query(
      collection(db, ordersPath),
      orderBy('createdAtMs', 'desc'),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          docId: d.id,
          ...(d.data() as Omit<TopUpOrder, 'docId'>)
        }));
        setOwnerOrders(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, ordersPath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    const usersPath = 'users';
    const usersQuery = query(
      collection(db, usersPath),
      orderBy('lastLoginMs', 'desc'),
      limit(100)
    );
    const unsubUsers = onSnapshot(
      usersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          docId: d.id,
          ...(d.data() as Omit<UserActivity, 'docId'>)
        }));
        setOwnerUsers(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, usersPath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    return () => {
      unsubOrders();
      unsubUsers();
    };
  }, [authReady, isOwner, isOwnerPanelOpen]);

  // Auth Handlers
  const handleGoogleLogin = async () => {
    setIsAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const session: UserSession = {
        uid: result.user.uid,
        name: result.user.displayName || 'Gmail Player',
        email: result.user.email || 'user@gmail.com',
        emailVerified: result.user.emailVerified,
        provider: 'Gmail'
      };
      await recordUserActivity(session, 'Gmail', 'Login');
      pushToast(`Gmail बाट लगइन भयो! स्वागत छ, ${session.name}`);
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleFacebookLogin = async () => {
    setIsAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, facebookProvider);
      const session: UserSession = {
        uid: result.user.uid,
        name: result.user.displayName || 'Facebook Player',
        email: result.user.email || 'facebook-user@facebook.com',
        emailVerified: result.user.emailVerified,
        provider: 'Facebook'
      };
      await recordUserActivity(session, 'Facebook', 'Login');
      pushToast(`Facebook बाट लगइन भयो! स्वागत छ, ${session.name}`);
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleEmailLogin = async (email: string, password: string) => {
    setIsAuthBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const session: UserSession = {
        uid: cred.user.uid,
        name: cred.user.displayName || email.split('@')[0],
        email: cred.user.email || email.trim(),
        emailVerified: cred.user.emailVerified,
        provider: 'Email/Password'
      };
      await recordUserActivity(session, 'Email/Password', 'Login');
      pushToast(`स्वागत छ, ${session.name}!`);
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleCreateAccount = async (name: string, email: string, password: string) => {
    setIsAuthBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: clampString(name, 100) });
      await sendEmailVerification(cred.user);
      const session: UserSession = {
        uid: cred.user.uid,
        name: clampString(name, 100),
        email: cred.user.email || email.trim(),
        emailVerified: cred.user.emailVerified,
        provider: 'Email/Password'
      };
      setUser(session);
      pushToast(
        `अकाउन्ट बन्यो! कृपया ${session.email} मा पठाइएको Verification Link क्लिक गर्नुहोस्।`,
        'warning'
      );
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    if (!email.trim()) {
      pushToast('पासवर्ड रिसेट गर्न पहिले Email ID लेख्नुहोस्।', 'warning');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      pushToast(`${email.trim()} मा Password Reset लिङ्क पठाइएको छ!`);
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      pushToast('Verification इमेल पुनः पठाइयो!');
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await reload(auth.currentUser);
      const refreshed = auth.currentUser;
      const session: UserSession = {
        uid: refreshed.uid,
        name: refreshed.displayName || (refreshed.email ? refreshed.email.split('@')[0] : 'Player'),
        email: refreshed.email || 'user@gmail.com',
        emailVerified: refreshed.emailVerified,
        provider: detectProviderName(refreshed.providerData.map((p) => p.providerId))
      };
      setUser(session);
      if (refreshed.emailVerified) {
        await recordUserActivity(session, session.provider, 'Sign Up');
        pushToast('इमेल प्रमाणित भयो! अब तपाईं अर्डर गर्न सक्नुहुन्छ।');
      } else {
        pushToast('अझै Verify भएको छैन। कृपया इमेल Inbox/Spam चेक गर्नुहोस्।', 'warning');
      }
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsOwnerPanelOpen(false);
      setIsMyOrdersOpen(false);
      setSelectedOrderTarget(null);
      pushToast('तपाईं लगआउट हुनुभयो।', 'warning');
    } catch (err) {
      pushToast(getFirebaseErrorMessage(err), 'error');
    }
  };

  // Store Actions
  const handleSelectPackage = (game: GameKey, pkg: PackageItem) => {
    setSelectedOrderTarget({
      gameTitle: game === 'ff' ? 'Free Fire' : 'PUBG Mobile',
      pkg
    });
  };

  const handleCopyEsewa = () => {
    const num = storeConfig.esewaNumber;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(num)
        .then(() => pushToast(`eSewa Number ${num} कपी भयो!`))
        .catch(() => pushToast(`eSewa Number: ${num}`));
    } else {
      pushToast(`eSewa Number: ${num}`);
    }
  };

  const handleSubmitOrder = async (payload: {
    playerUid: string;
    playerName: string;
    screenshot: string;
  }) => {
    if (!user || !selectedOrderTarget) return;
    if (!user.emailVerified) {
      pushToast(
        'अर्डर सेभ गर्न पहिले आफ्नो Email Verify गर्नुहोस् वा Gmail बाट Login गर्नुहोस्।',
        'error'
      );
      return;
    }

    setIsOrderBusy(true);
    const orderCode = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowStr = new Date().toLocaleString('ne-NP', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
    const orderDocId = `${user.uid}_${Date.now()}`.slice(0, 128);

    const newOrder = {
      orderId: orderCode,
      userId: clampString(user.uid, 128),
      customerEmail: clampString(user.email, 254) || 'user@gmail.com',
      customerName: clampString(user.name, 100) || 'Player',
      game: selectedOrderTarget.gameTitle,
      packageName: clampString(selectedOrderTarget.pkg.name, 100),
      price: Number(selectedOrderTarget.pkg.price),
      playerUid: clampString(payload.playerUid, 64),
      playerName: clampString(payload.playerName, 64),
      screenshot: payload.screenshot.slice(0, 350000),
      status: 'Pending' as const,
      createdAtLabel: clampString(nowStr, 80),
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await setDoc(doc(db, 'orders', orderDocId), newOrder);
      setSelectedOrderTarget(null);
      pushToast(`Order Confirmed! (${orderCode}) — Status: Pending`);
      setIsMyOrdersOpen(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderDocId}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    } finally {
      setIsOrderBusy(false);
    }
  };

  // Owner Panel Actions
  const handleOpenOwnerPanel = () => {
    if (isOwner) {
      setIsOwnerPanelOpen(true);
    } else {
      setIsOwnerPinOpen(true);
    }
  };

  const handlePinVerifiedAndRequestOwnerSignIn = async () => {
    if (isOwner) {
      setIsOwnerPinOpen(false);
      setIsOwnerPanelOpen(true);
      return;
    }
    setPendingOwnerOpenAfterSignIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email?.toLowerCase() !== OWNER_EMAIL.toLowerCase()) {
        setPendingOwnerOpenAfterSignIn(false);
        pushToast(`कृपया Owner Gmail (${OWNER_EMAIL}) छान्नुहोस्।`, 'error');
      } else {
        const session: UserSession = {
          uid: result.user.uid,
          name: result.user.displayName || 'Ishwor Rajbanshi',
          email: result.user.email,
          emailVerified: result.user.emailVerified,
          provider: 'Gmail'
        };
        await recordUserActivity(session, 'Gmail', 'Login');
        pushToast('Owner Control Panel अनलक भयो!');
      }
    } catch (err) {
      setPendingOwnerOpenAfterSignIn(false);
      pushToast(getFirebaseErrorMessage(err), 'error');
    }
  };

  const handleUpdateOrderStatus = async (
    docId: string,
    orderId: string,
    status: OrderStatus
  ) => {
    try {
      await updateDoc(doc(db, 'orders', docId), {
        status,
        updatedAt: serverTimestamp()
      });
      pushToast(`Order ${orderId} लाई ${status} गरियो!`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${docId}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleResetOrders = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
      await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, 'orders', d.id))));
      pushToast('सबै अर्डर डाटा रिसेट गरियो।', 'warning');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, 'orders');
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleSaveConfig = async (nextConfig: StoreConfig) => {
    setIsSavingConfig(true);
    const sanitized = {
      siteName: clampString(nextConfig.siteName, 100),
      address: clampString(nextConfig.address, 160),
      esewaName: clampString(nextConfig.esewaName, 80),
      esewaNumber: clampString(nextConfig.esewaNumber, 20),
      whatsapp: clampString(nextConfig.whatsapp, 20),
      email: clampString(nextConfig.email, 120),
      quote: clampString(nextConfig.quote, 400),
      updatedAt: serverTimestamp()
    };
    try {
      await setDoc(doc(db, 'settings', 'storeConfig'), sanitized);
      setStoreConfig({
        siteName: sanitized.siteName,
        address: sanitized.address,
        esewaName: sanitized.esewaName,
        esewaNumber: sanitized.esewaNumber,
        whatsapp: sanitized.whatsapp,
        email: sanitized.email,
        quote: sanitized.quote
      });
      pushToast('Configuration Firebase मा सेभ भयो!');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'settings/storeConfig');
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleResetConfig = async () => {
    await handleSaveConfig(DEFAULT_CONFIG);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#090B10] flex items-center justify-center text-slate-300 text-sm">
        Loading {storeConfig.siteName}...
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {!user ? (
        <LoginView
          config={storeConfig}
          isSubmitting={isAuthBusy}
          onGoogleLogin={handleGoogleLogin}
          onFacebookLogin={handleFacebookLogin}
          onEmailLogin={handleEmailLogin}
          onCreateAccount={handleCreateAccount}
          onForgotPassword={handleForgotPassword}
          onOpenOwnerPin={handleOpenOwnerPanel}
        />
      ) : (
        <StoreView
          user={user}
          config={storeConfig}
          myOrdersCount={myOrders.length}
          isOwner={isOwner}
          onSelectPackage={handleSelectPackage}
          onOpenMyOrders={() => setIsMyOrdersOpen(true)}
          onOpenOwnerPanel={handleOpenOwnerPanel}
          onLogout={handleLogout}
          onResendVerification={handleResendVerification}
          onRefreshVerification={handleRefreshVerification}
        />
      )}

      <OrderModal
        isOpen={Boolean(selectedOrderTarget)}
        gameTitle={selectedOrderTarget?.gameTitle || 'Free Fire'}
        pkg={selectedOrderTarget?.pkg || null}
        config={storeConfig}
        isSubmitting={isOrderBusy}
        onClose={() => setSelectedOrderTarget(null)}
        onCopyEsewa={handleCopyEsewa}
        onNotify={pushToast}
        onSubmitOrder={handleSubmitOrder}
      />

      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        orders={myOrders}
        onClose={() => setIsMyOrdersOpen(false)}
        onViewReceipt={(img) => setLightboxImage(img)}
      />

      <OwnerPinModal
        isOpen={isOwnerPinOpen}
        onClose={() => setIsOwnerPinOpen(false)}
        onPinVerifiedAndRequestOwnerSignIn={handlePinVerifiedAndRequestOwnerSignIn}
        onError={(msg) => pushToast(msg, 'error')}
      />

      <OwnerPanelModal
        isOpen={isOwnerPanelOpen}
        orders={ownerOrders}
        users={ownerUsers}
        config={storeConfig}
        isSavingConfig={isSavingConfig}
        onClose={() => setIsOwnerPanelOpen(false)}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onResetOrders={handleResetOrders}
        onSaveConfig={handleSaveConfig}
        onResetConfig={handleResetConfig}
        onViewReceipt={(img) => setLightboxImage(img)}
      />

      <ReceiptLightboxModal
        imageSrc={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
