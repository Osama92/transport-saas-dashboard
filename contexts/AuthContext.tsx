import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    auth, 
    db, 
    storage,
    doc,
    setDoc,
    getDoc,
    updateDoc
} from '../firebase/init';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged, 
    updateProfile,
    updatePassword as firebaseUpdatePassword,
    User as FirebaseUser
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { User as AppUser } from '../types';

// The shape of our user document in Firestore
interface FirestoreUser {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    phone?: string;
    whatsappOptIn?: boolean;
    role: string | null;
    subscriptionPlan?: string;
    partnerId?: string; // For drivers
}

interface AuthContextType {
    currentUser: AppUser | null;
    userRole: string | null;
    loading: boolean;
    signUp: (email: string, password: string, fullName: string, phone: string) => Promise<void>;
    logIn: (email: string, password: string) => Promise<void>;
    logOut: () => Promise<void>;
    updateUserRole: (role: string) => Promise<void>;
    updateUserSubscription: (planKey: string) => Promise<void>;
    updateDisplayName: (newName: string) => Promise<void>;
    updatePassword: (newPassword: string) => Promise<void>;
    updateProfilePicture: (file: File) => Promise<void>;
    updateNotificationPreferences: (prefs: { phone: string; whatsappOptIn: boolean }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // User is signed in, get their data from Firestore
                const userDocRef = doc(db, 'users', user.uid);

                try {
                    const userDocSnap = await getDoc(userDocRef);

                    if (userDocSnap.exists()) {
                        const firestoreUser = userDocSnap.data() as FirestoreUser;
                        const appUser: AppUser = {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName,
                            photoURL: user.photoURL,
                            phone: firestoreUser.phone,
                            whatsappOptIn: firestoreUser.whatsappOptIn,
                            role: firestoreUser.role,
                            partnerId: firestoreUser.partnerId
                        };
                        setCurrentUser(appUser);
                        setUserRole(firestoreUser.role);
                    } else {
                        // Document doesn't exist - create it now (recovery mode)
                        console.warn('User document not found in Firestore. Creating one now...');
                        const newUserDoc: FirestoreUser = {
                            uid: user.uid,
                            email: user.email!,
                            displayName: user.displayName || 'User',
                            photoURL: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
                            phone: '',
                            whatsappOptIn: false,
                            role: null
                        };

                        try {
                            await setDoc(userDocRef, newUserDoc);
                            const appUser: AppUser = {
                                uid: user.uid,
                                email: user.email,
                                displayName: user.displayName,
                                photoURL: user.photoURL,
                                phone: '',
                                whatsappOptIn: false,
                                role: null
                            };
                            setCurrentUser(appUser);
                            setUserRole(null);
                        } catch (createError) {
                            console.error('Failed to create user document:', createError);
                            // If we can't create the document, log them out
                            await signOut(auth);
                            setCurrentUser(null);
                            setUserRole(null);
                        }
                    }
                } catch (firestoreError) {
                    console.error('Firestore read error:', firestoreError);
                    // If Firestore read fails, we can still use auth data
                    const appUser: AppUser = {
                        uid: user.uid,
                        email: user.email,
                        displayName: user.displayName,
                        photoURL: user.photoURL,
                        role: null
                    };
                    setCurrentUser(appUser);
                    setUserRole(null);
                }
            } else {
                // User is signed out
                setCurrentUser(null);
                setUserRole(null);
            }
            setLoading(false);
        });

        return unsubscribe; // Cleanup subscription on unmount
    }, []);

    const signUp = async (email: string, password: string, fullName: string, phone: string) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Update profile in Firebase Auth
            await updateProfile(user, { displayName: fullName, photoURL: `https://picsum.photos/seed/${user.uid}/40/40` });

            // Create user document in Firestore
            const userDocRef = doc(db, 'users', user.uid);
            const newUserDoc: FirestoreUser = {
                uid: user.uid,
                email: user.email!,
                displayName: fullName,
                phone,
                photoURL: user.photoURL!,
                whatsappOptIn: false,
                role: null // Role is set during onboarding
            };

            try {
                await setDoc(userDocRef, newUserDoc);
            } catch (firestoreError: any) {
                console.error("Firestore error:", firestoreError);
                // If Firestore fails, we still have the auth user, so we can continue
                // The app will prompt to set up the user document on next login
                if (firestoreError.code === 'permission-denied') {
                    throw new Error('FIRESTORE_PERMISSION_DENIED: Please configure Firestore security rules to allow authenticated users to create documents.');
                }
                throw firestoreError;
            }
            // The onAuthStateChanged listener will handle setting the app state
        } catch (error: any) {
            console.error("Sign up error:", error);
            throw error;
        }
    };
    
    const logIn = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
        // The onAuthStateChanged listener will handle setting the app state
    };

    const logOut = async () => {
        await signOut(auth);
    };

    const updateUserRole = async (role: string) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, { role });
        setUserRole(role);
        setCurrentUser(prev => prev ? { ...prev, role } : null);
    };
    
    const updateUserSubscription = async (planKey: string) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, { subscriptionPlan: planKey });
    };
    
    const updateDisplayName = async (newName: string) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        await updateProfile(auth.currentUser, { displayName: newName });
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, { displayName: newName });
        setCurrentUser(prev => prev ? { ...prev, displayName: newName } : null);
    };

    const updatePassword = async (newPassword: string) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        await firebaseUpdatePassword(auth.currentUser, newPassword);
    };

    const updateProfilePicture = async (file: File) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        const storageRef = ref(storage, `profile-pictures/${auth.currentUser.uid}`);
        await uploadBytes(storageRef, file);
        const photoURL = await getDownloadURL(storageRef);
        
        await updateProfile(auth.currentUser, { photoURL });
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, { photoURL });
        setCurrentUser(prev => prev ? { ...prev, photoURL } : null);
    };

    const updateNotificationPreferences = async (prefs: { phone: string; whatsappOptIn: boolean }) => {
        if (!auth.currentUser) throw new Error("No user is currently signed in.");
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, {
            phone: prefs.phone,
            whatsappOptIn: prefs.whatsappOptIn
        });
         setCurrentUser(prev => prev ? { ...prev, ...prefs } : null);
    };

    const value = {
        currentUser,
        userRole,
        loading,
        signUp,
        logIn,
        logOut,
        updateUserRole,
        updateUserSubscription,
        updateDisplayName,
        updatePassword,
        updateProfilePicture,
        updateNotificationPreferences,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};