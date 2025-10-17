// ZUSTAND-like Store (Simplified for Single File)
const useTaskStore = (function() {
    let state = {
        // ... (data state awal)
        tasks: [],
        isLoading: true,
        db: null,
        auth: null,
        userId: null,
    };
    let listeners = new Set();

    // Fungsi untuk mengubah state dan memberi tahu listener (komponen React)
    const setState = (newState) => {
        state = { ...state, ...newState };
        listeners.forEach(listener => listener(state));
    };

    const get = () => state;

    // Fungsi untuk membuat komponen React mendengarkan perubahan state
    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    // --- FUNGSI UTAMA FIREBASE DAN FIRESTOR ---
    const initFirebase = async () => {
        // ... (Logika inisialisasi Firebase dan Auth)
    };

    const setupFirestoreListener = (db, userId) => {
        // ... (Logika onSnapshot untuk real-time data)
    };
    
    // Public methods for the store (untuk Add, Update, Delete)
    const addTask = async (task) => { /* ... */ };
    const updateTask = async (taskId, updates) => { /* ... */ };
    const deleteTask = async (taskId) => { /* ... */ };

    initFirebase(); // Inisialisasi dijalankan saat pertama kali didefinisikan
    
    return {
        get, subscribe, addTask, updateTask, deleteTask, initFirebase,
        // Ini adalah hook yang akan digunakan oleh komponen React (contoh: Dashboard)
        useStore: () => {
            const [localState, setLocalState] = useState(get());
            useEffect(() => {
                const listener = (newState) => setLocalState(newState);
                return subscribe(listener);
            }, []);
            return localState;
        },
    };
})();
// END ZUSTAND-like Store