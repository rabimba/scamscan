import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnalysisResult, Preferences } from './types';

interface AppState {
  preferences: Preferences;
  currentImage: string | null;
  currentAnalysis: AnalysisResult | null;
  isAnalyzing: boolean;
  isDemoMode: boolean;
  demoId: string | null;
  analysisHistory: AnalysisResult[];
  error: string | null;

  setCurrentImage: (uri: string | null) => void;
  setCurrentAnalysis: (result: AnalysisResult | null) => void;
  setIsAnalyzing: (loading: boolean) => void;
  setDemoMode: (isDemoMode: boolean, demoId?: string | null) => void;
  setError: (error: string | null) => void;
  addToHistory: (result: AnalysisResult) => void;
  clearCurrentAnalysis: () => void;
}

export type AppStore = AppState;

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      preferences: {},
      currentImage: null,
      currentAnalysis: null,
      isAnalyzing: false,
      isDemoMode: false,
      demoId: null,
      analysisHistory: [],
      error: null,

      setCurrentImage: (uri) => set({ currentImage: uri }),
      setCurrentAnalysis: (result) => set({ currentAnalysis: result }),
      setIsAnalyzing: (loading) => set({ isAnalyzing: loading }),
      setDemoMode: (isDemoMode, demoId = null) => set({ isDemoMode, demoId }),
      setError: (error) => set({ error }),
      addToHistory: (result) =>
        set((state) => ({
          analysisHistory: [result, ...state.analysisHistory].slice(0, 20),
        })),
      clearCurrentAnalysis: () =>
        set({
          currentImage: null,
          currentAnalysis: null,
          isAnalyzing: false,
          isDemoMode: false,
          demoId: null,
          error: null,
        }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        preferences: state.preferences,
        analysisHistory: state.analysisHistory,
      }),
    }
  )
);
