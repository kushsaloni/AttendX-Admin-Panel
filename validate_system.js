const { initializeApp } = require("firebase/app");
const { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } = require("firebase/auth");
const { getFirestore, doc, setDoc, getDoc, GeoPoint } = require("firebase/firestore");

const firebaseConfig = {
    apiKey: "AIzaSyBvfj-XmQp6hw31A2YBx6GfY2zMQ3oZ8lw",
    authDomain: "attendance-system-32721.firebaseapp.com",
    projectId: "attendance-system-32721",
    storageBucket: "attendance-system-32721.firebasestorage.app",
    messagingSenderId: "31391930043",
    appId: "1:31391930043:web:faa9f130a90509dbbffb9e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function ensureUser(email, password, role, name) {
    let uid;
    try {
        console.log(`Checking/Creating user: ${email}...`);
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        uid = userCred.user.uid;
        console.log(`Created new user: ${email} (UID: ${uid})`);
    } catch (e) {
        if (e.code === 'auth/email-already-in-use') {
            const userCred = await signInWithEmailAndPassword(auth, email, password);
            uid = userCred.user.uid;
            console.log(`User already exists: ${email} (UID: ${uid})`);
        } else {
            throw e;
        }
    }

    if (uid) {
        console.log(`Updating Firestore record for ${email}...`);
        await setDoc(doc(db, "users", uid), {
            name: name,
            email: email,
            role: role,
            updatedAt: new Date().toISOString()
        });
        console.log(`Firestore record updated for ${role}.`);
    }
    return uid;
}

async function validateAndFix() {
    console.log("--- SYSTEM VALIDATION STARTED ---");

    try {
        // 1. Ensure Auth Users & Firestore Records
        await ensureUser("admin@test.com", "123456", "admin", "Super Admin");
        await ensureUser("employee@test.com", "123456", "employee", "Alex Sterling");

        // Also ensure emp@test.com from screenshot just in case
        try {
            await ensureUser("emp@test.com", "123456", "employee", "Demo Employee");
        } catch (e) { }

        // 2. Ensure Settings Collection
        console.log("Setting up office_location...");
        await setDoc(doc(db, "settings", "office_location"), {
            location: new GeoPoint(23.2599, 77.4126),
            radius: 10,
            updatedAt: new Date().toISOString()
        });
        console.log("Office settings established.");

        // 3. Final Connection Check
        const settingsSnap = await getDoc(doc(db, "settings", "office_location"));
        if (settingsSnap.exists()) {
            console.log("✅ SUCCESS: Full system connection validated (Firestore Read/Write Active).");
        }

    } catch (error) {
        console.error("❌ ERROR during validation:");
        if (error.code === 'permission-denied') {
            console.error("PERMISSION DENIED: You MUST update your Firestore Rules to allow read/write.");
            console.error("Go to Firebase Console -> Firestore -> Rules and use:");
            console.error("allow read, write: if request.auth != null;");
        } else {
            console.error(error.message);
        }
    }

    console.log("--- VALIDATION OVER ---");
    process.exit(0);
}

validateAndFix();
