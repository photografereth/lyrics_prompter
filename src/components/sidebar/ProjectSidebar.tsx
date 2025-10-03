import { useState } from 'react';
import { useLyricsStore } from '@/store/lyricsStore';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LyricsProject } from '@/types';
import {
  FolderPlus,
  Music,
  Trash2,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export function ProjectSidebar() {
  const {
    projects,
    currentProject,
    createProject,
    loadProject,
    deleteProject,
    sidebarOpen,
    setSidebarOpen,
  } = useLyricsStore();

  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      createProject(newProjectName.trim());
      setNewProjectName('');
      setShowNewProjectForm(false);
    }
  };

  const handleDeleteProject = (project: LyricsProject) => {
    if (window.confirm(`Tem certeza que deseja excluir o projeto "${project.name}"?`)) {
      deleteProject(project.id);
    }
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <>
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-50 bg-white shadow-md"
      >
        {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </Button>

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-lg transition-transform duration-300 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '320px' }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Lyrics Prompter
            </h2>

            {/* Search */}
            <div className="relative mb-4">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Buscar projetos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* New Project Button */}
            <Button
              onClick={() => setShowNewProjectForm(true)}
              className="w-full"
              size="sm"
            >
              <FolderPlus size={16} className="mr-2" />
              Novo Projeto
            </Button>
          </div>

          {/* New Project Form */}
          {showNewProjectForm && (
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <Input
                placeholder="Nome do projeto..."
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateProject();
                  } else if (e.key === 'Escape') {
                    setShowNewProjectForm(false);
                    setNewProjectName('');
                  }
                }}
                autoFocus
                className="mb-2"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateProject}
                  size="sm"
                  disabled={!newProjectName.trim()}
                >
                  Criar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowNewProjectForm(false);
                    setNewProjectName('');
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {/* Projects List */}
          <div className="flex-1 overflow-y-auto">
            {filteredProjects.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                {projects.length === 0 ? (
                  <div>
                    <Music size={32} className="mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">Nenhum projeto criado ainda</p>
                  </div>
                ) : (
                  <p className="text-sm">Nenhum projeto encontrado</p>
                )}
              </div>
            ) : (
              <div className="p-2">
                {filteredProjects
                  .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                  .map((project) => (
                    <Card
                      key={project.id}
                      className={`mb-2 cursor-pointer transition-all hover:shadow-md ${
                        currentProject?.id === project.id
                          ? 'ring-2 ring-blue-500 bg-blue-50'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => loadProject(project.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-gray-900 truncate">
                              {project.name}
                            </h4>
                            {project.lyrics.title && (
                              <p className="text-xs text-gray-600 truncate mt-1">
                                {project.lyrics.title}
                              </p>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Music size={12} />
                                {project.lyrics.verses.length} seções
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={12} />
                                {formatDate(new Date(project.updatedAt))}
                              </span>
                            </div>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProject(project);
                            }}
                            className="p-1 h-auto ml-2 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>

                        {/* Project Preview */}
                        {project.lyrics.verses.length > 0 && (
                          <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
                            <div className="text-gray-600 font-medium mb-1">
                              Preview:
                            </div>
                            <div className="text-gray-700 line-clamp-3">
                              {project.lyrics.verses[0]?.lines
                                .filter(line => line.trim())
                                .slice(0, 2)
                                .join(' / ') || 'Projeto vazio'}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">
              {projects.length} projeto{projects.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}