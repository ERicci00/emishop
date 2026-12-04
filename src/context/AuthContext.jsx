
import {
createContext,
useContext,
useEffect,
useState
} from "react";

import {
createUserWithEmailAndPassword,
signInWithEmailAndPassword,
signOut,
onAuthStateChanged,
updateProfile
} from "firebase/auth";

import {
doc,
getDoc,
setDoc,
serverTimestamp
} from "firebase/firestore";

import { auth, db } from "../firebase/config";

const AuthContext = createContext(null);

const ADMIN_UIDS = [
"F1ZiHVmX8whPbccsbEjXT6hDjRI3"
];

export function AuthProvider({ children }) {

const [user, setUser] = useState(null);
const [profile, setProfile] = useState(null);
const [loading, setLoading] = useState(true);

const isAdmin = ADMIN_UIDS.includes(user?.uid ?? "");
  // Detectar si hay una sesión iniciada
useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    setUser(currentUser);

    if (currentUser) {
        try {
        const referencia = doc(db, "usuarios", currentUser.uid);
        const documento = await getDoc(referencia);

        if (documento.exists()) {
            setProfile(documento.data());
        } else {
            setProfile({
            nombre: currentUser.displayName || "",
            saludo: "Te damos la bienvenida"
            });
        }
        } catch (error) {
        console.error("Error al cargar el perfil:", error);

        setProfile({
            nombre: currentUser.displayName || "",
            saludo: "Te damos la bienvenida"
        });
        }
    } else {
        setProfile(null);
    }

    setLoading(false);
    });

    return unsubscribe;
}, []);

  // Registrar usuario con nombre y saludo personalizado
const register = async (nombre, email, password, saludo) => {
    const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
    );

    await updateProfile(credential.user, {
    displayName: nombre
    });

    const nuevoPerfil = {
    nombre,
    email,
    saludo,
    creadoEn: serverTimestamp()
    };

    await setDoc(
    doc(db, "usuarios", credential.user.uid),
    nuevoPerfil
    );

    setProfile(nuevoPerfil);

    return credential;
};

  // Iniciar sesión
const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

  // Cerrar sesión
const logout = () => {
    return signOut(auth);
};

const value = {
    user,
    profile,
    loading,
    isAdmin,
    register,
    login,
    logout
};

return (
    <AuthContext.Provider value={value}>
    {children}
    </AuthContext.Provider>
);
}

export function useAuth() {
return useContext(AuthContext);
}
