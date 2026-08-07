import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { LyricsProject, ChatMessage, LyricsStructure, SunoOptions, MusicGenre, MusicMood } from '@/types';

const DEFAULT_SUNO_OPTIONS: SunoOptions = {
  vocalGender: 'any',
  weirdness: 30,
  styleInfluence: 70,
};

interface LyricsStore {
  // Current project state
  currentProject: LyricsProject | null;
  projects: LyricsProject[];

  // Chat state
  chatMessages: ChatMessage[];
  isGenerating: boolean;

  // Editor state
  editorContent: string;
  selectedVerse: string | null;

  // UI state
  sidebarOpen: boolean;
  activeTab: 'chat' | 'editor' | 'preview';

  // Actions
  createProject: (name: string) => void;
  loadProject: (projectId: string) => void;
  updateProject: (project: Partial<LyricsProject>) => void;
  deleteProject: (projectId: string) => void;

  // Chat actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  setGenerating: (generating: boolean) => void;

  // Editor actions
  updateEditorContent: (content: string) => void;
  selectVerse: (verseId: string | null) => void;
  updateLyrics: (lyrics: LyricsStructure) => void;

  // UI actions
  setSidebarOpen: (open: boolean) => void;
  setActiveTab: (tab: 'chat' | 'editor' | 'preview') => void;

  // Suno AI actions
  updateSunoOptions: (options: Partial<SunoOptions>) => void;
  setProjectGenre: (genre: MusicGenre | undefined) => void;
  setProjectMood: (mood: MusicMood | undefined) => void;
}

export const useLyricsStore = create<LyricsStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentProject: null,
        projects: [],
        chatMessages: [],
        isGenerating: false,
        editorContent: '',
        selectedVerse: null,
        sidebarOpen: true,
        activeTab: 'chat',

        // Project actions
        createProject: (name: string) => {
          const newProject: LyricsProject = {
            id: crypto.randomUUID(),
            name,
            lyrics: {
              id: crypto.randomUUID(),
              verses: [],
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            chatHistory: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          set((state) => ({
            projects: [...state.projects, newProject],
            currentProject: newProject,
            chatMessages: [],
            editorContent: '',
          }));
        },

        loadProject: (projectId: string) => {
          const project = get().projects.find(p => p.id === projectId);
          if (project) {
            set({
              currentProject: project,
              chatMessages: project.chatHistory,
              editorContent: project.lyrics.verses.map(v => v.lines.join('\n')).join('\n\n'),
            });
          }
        },

        updateProject: (updates: Partial<LyricsProject>) => {
          const { currentProject } = get();
          if (!currentProject) return;

          const updatedProject = {
            ...currentProject,
            ...updates,
            updatedAt: new Date(),
          };

          set((state) => ({
            currentProject: updatedProject,
            projects: state.projects.map(p =>
              p.id === currentProject.id ? updatedProject : p
            ),
          }));
        },

        deleteProject: (projectId: string) => {
          set((state) => ({
            projects: state.projects.filter(p => p.id !== projectId),
            currentProject: state.currentProject?.id === projectId ? null : state.currentProject,
          }));
        },

        // Chat actions
        addMessage: (message) => {
          const newMessage: ChatMessage = {
            ...message,
            id: crypto.randomUUID(),
            timestamp: new Date(),
          };

          set((state) => {
            const updatedMessages = [...state.chatMessages, newMessage];

            // Update current project's chat history
            if (state.currentProject) {
              const updatedProject = {
                ...state.currentProject,
                chatHistory: updatedMessages,
                updatedAt: new Date(),
              };

              return {
                chatMessages: updatedMessages,
                currentProject: updatedProject,
                projects: state.projects.map(p =>
                  p.id === updatedProject.id ? updatedProject : p
                ),
              };
            }

            return { chatMessages: updatedMessages };
          });
        },

        clearChat: () => {
          set({ chatMessages: [] });
        },

        setGenerating: (generating: boolean) => {
          set({ isGenerating: generating });
        },

        // Editor actions
        updateEditorContent: (content: string) => {
          set({ editorContent: content });
        },

        selectVerse: (verseId: string | null) => {
          set({ selectedVerse: verseId });
        },

        updateLyrics: (lyrics: LyricsStructure) => {
          const { currentProject } = get();
          if (!currentProject) return;

          const updatedProject = {
            ...currentProject,
            lyrics: {
              ...lyrics,
              updatedAt: new Date(),
            },
            updatedAt: new Date(),
          };

          set((state) => ({
            currentProject: updatedProject,
            projects: state.projects.map(p =>
              p.id === currentProject.id ? updatedProject : p
            ),
          }));
        },

        // UI actions
        setSidebarOpen: (open: boolean) => {
          set({ sidebarOpen: open });
        },

        setActiveTab: (tab: 'chat' | 'editor' | 'preview') => {
          set({ activeTab: tab });
        },

        // Suno AI actions
        updateSunoOptions: (options: Partial<SunoOptions>) => {
          const { currentProject } = get();
          if (!currentProject) return;

          const updatedProject = {
            ...currentProject,
            sunoOptions: {
              ...DEFAULT_SUNO_OPTIONS,
              ...currentProject.sunoOptions,
              ...options,
            },
            updatedAt: new Date(),
          };

          set((state) => ({
            currentProject: updatedProject,
            projects: state.projects.map(p =>
              p.id === currentProject.id ? updatedProject : p
            ),
          }));
        },

        setProjectGenre: (genre: MusicGenre | undefined) => {
          const { currentProject } = get();
          if (!currentProject) return;

          const updatedProject = {
            ...currentProject,
            genre,
            updatedAt: new Date(),
          };

          set((state) => ({
            currentProject: updatedProject,
            projects: state.projects.map(p =>
              p.id === currentProject.id ? updatedProject : p
            ),
          }));
        },

        setProjectMood: (mood: MusicMood | undefined) => {
          const { currentProject } = get();
          if (!currentProject) return;

          const updatedProject = {
            ...currentProject,
            mood,
            updatedAt: new Date(),
          };

          set((state) => ({
            currentProject: updatedProject,
            projects: state.projects.map(p =>
              p.id === currentProject.id ? updatedProject : p
            ),
          }));
        },
      }),
      {
        name: 'lyrics-store',
        partialize: (state) => ({
          projects: state.projects,
          currentProject: state.currentProject,
        }),
      }
    ),
    { name: 'lyrics-store' }
  )
);