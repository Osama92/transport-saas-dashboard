// This file is used to re-export from the Firebase SDK to resolve module path issues.
// An empty file with this name can shadow the node_modules package, causing import errors.

// FIX: This file's content was causing a circular dependency by shadowing the real 'firebase/firestore' package.
// It has been emptied. All firestore-related exports are now handled in `firebase/init.ts`.
