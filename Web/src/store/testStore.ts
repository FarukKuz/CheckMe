import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface TestData {
    id: string;
    owner: string;
    name: string;
    repoUrl: string;
    status: string;
    standardChecks: any[];
    logicTests: any[];
}

interface TestStore {
    url: string;
    project: string;
    tests: TestData[];
    currentTest: TestData | null;
    loading: boolean;
    _hasHydrated: boolean;
    setHasHydrated: (state: boolean) => void;
    setUrl: (url: string) => void;
    setProject: (project: string) => void;
    setTests: (tests: TestData[]) => void;
    addTest: (test: TestData) => void;
    setCurrentTest: (test: TestData | null) => void;
    updateCurrentTest: (updater: (prev: TestData | null) => TestData | null) => void;
    setLoading: (loading: boolean) => void;
    reset: () => void;
}

export const useTestStore = create<TestStore>()(
    persist(
        (set) => ({
            url: '',
            project: 'push_swap',
            tests: [],
            currentTest: null,
            loading: false,
            _hasHydrated: false,
            setHasHydrated: (state) => set({ _hasHydrated: state }),
            setUrl: (url) => set({ url }),
            setProject: (project) => set({ project }),
            setTests: (tests) => set({ tests }),
            addTest: (test) => set((state) => ({ tests: [test, ...state.tests] })),
            setCurrentTest: (currentTest) => set({ currentTest }),
            updateCurrentTest: (updater) => set((state) => ({ currentTest: updater(state.currentTest) })),
            setLoading: (loading) => set({ loading }),
            reset: () => set({ url: '', tests: [], currentTest: null, loading: false }),
        }),
        {
            name: 'checkme-test-store',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                url: state.url,
                project: state.project,
                tests: state.tests
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
