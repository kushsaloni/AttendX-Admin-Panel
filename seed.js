const { initializeApp } = require("firebase/app");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require("firebase/auth");
const { getFirestore, doc, setDoc, collection, addDoc, GeoPoint } = require("firebase/firestore");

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

async function seed() {
    console.log("Seeding started...");

    // 1. Create Admin
    let adminUid;
    try {
        const adminRes = await createUserWithEmailAndPassword(auth, "admin@test.com", "123456");
        adminUid = adminRes.user.uid;
        console.log("Admin account created:", adminUid);
    } catch (e) {
        if (e.code === 'auth/email-already-in-use') {
            console.log("Admin account already exists.");
            const signInRes = await signInWithEmailAndPassword(auth, "admin@test.com", "123456");
            adminUid = signInRes.user.uid;
        } else {
            console.error("Admin creation failed:", e.message);
        }
    }

    if (adminUid) {
        await setDoc(doc(db, "users", adminUid), {
            name: "Super Admin",
            email: "admin@test.com",
            role: "admin",
            createdAt: new Date()
        });
        console.log("Admin record updated in Firestore.");
    }

    // 2. Create Employee
    let employeeUid;
    try {
        const empRes = await createUserWithEmailAndPassword(auth, "employee@test.com", "123456");
        employeeUid = empRes.user.uid;
        console.log("Employee account created:", employeeUid);
    } catch (e) {
        if (e.code === 'auth/email-already-in-use') {
            console.log("Employee account already exists.");
            const signInRes = await signInWithEmailAndPassword(auth, "employee@test.com", "123456");
            employeeUid = signInRes.user.uid;
        } else {
            console.error("Employee creation failed:", e.message);
        }
    }

    if (employeeUid) {
        await setDoc(doc(db, "users", employeeUid), {
            name: "Alex Sterling",
            email: "employee@test.com",
            role: "employee",
            createdAt: new Date()
        });
        console.log("Employee record updated in Firestore.");
    }

    // 4. Add Office Location in settings collection
    await setDoc(doc(db, "settings", "office_location"), {
        location: new GeoPoint(23.2599, 77.4126),
        radius: 10
    });
    console.log("Office location set to 23.2599, 77.4126 with 10m radius");

    console.log("Seeding complete!");
    process.exit(0);
}

seed().catch(err => {
    console.error("Seeding failed with error:", err);
    process.exit(1);
});
