
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import OnboardingPage from './components/OnboardingPage';
import SubscriptionPage from './components/SubscriptionPage';
import AuthLayout from './components/AuthLayout';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const AppContent: React.FC = () => {
    const { t } = useTranslation();
    const { currentUser, userRole, loading, updateUserRole, updateUserSubscription } = useAuth();
    const [authPage, setAuthPage] = useState<'login' | 'signup'>('login');
    const [isOnboarding, setIsOnboarding] = useState(false);
    const [isSubscription, setIsSubscription] = useState(false);
    const [onboardingError, setOnboardingError] = useState('');

    const handleRoleSelection = async (roleId: string) => {
        setOnboardingError(''); // Clear previous error
        try {
            await updateUserRole(roleId);
            setIsOnboarding(false);
            setIsSubscription(true);
        } catch(error: any) {
            console.error("Failed to update user role:", error.code, error.message);
            if (error.code === 'permission-denied') {
                setOnboardingError('There was a problem setting your role. This is likely due to Firestore security rules. Please ensure that authenticated users have permission to update their own user document.');
            } else {
                setOnboardingError(`Failed to update role: ${error.message}. Please try again.`);
            }
        }
    };

    const handleSubscriptionComplete = (planKey?: string) => {
        if (planKey) {
            updateUserSubscription(planKey);
        }
        setIsSubscription(false);
    };

    const handleBackToOnboarding = () => {
        setIsSubscription(false);
        setIsOnboarding(true);
    };
    
    // Show a loading screen while checking for user session
    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    // User is logged in
    if (currentUser) {
        // But hasn't selected a role yet
        if (!userRole || isOnboarding || isSubscription) {
            if (isSubscription) {
                return <SubscriptionPage roleId={userRole || 'business'} onComplete={handleSubscriptionComplete} onBack={handleBackToOnboarding} />
            }
            // Default to onboarding
            return <OnboardingPage onComplete={handleRoleSelection} error={onboardingError} />;
        }
        // User is fully authenticated with a role
        return <Dashboard role={userRole} />;
    }

    // User is not logged in, show auth pages
    if (authPage === 'login') {
        return (
            <AuthLayout title={t('auth.welcomeTitle')} subtitle={t('auth.welcomeSubtitle')}>
                <LoginPage onSwitchToSignUp={() => setAuthPage('signup')} />
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title={t('auth.createTitle')} subtitle={t('auth.createSubtitle')}>
            <SignUpPage onSwitchToLogin={() => setAuthPage('login')} />
        </AuthLayout>
    );
}

const App: React.FC = () => {
    return (
      <AuthProvider>
        <div className="App">
            <AppContent />
        </div>
      </AuthProvider>
    );
};

export default App;
