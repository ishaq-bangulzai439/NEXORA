
import { useEffect, useMemo, useState } from 'react';
import { createUniqueId } from '../../utils/id';
import {
  getProjects,
  getTasks,
  createProject,
  updateProject,
  deleteProject as deleteProjectApi,
  createTask,
  updateTask,
  deleteTask as deleteTaskApi,
} from '../../services/api';
import './Dashboard.css';

const today = new Date();
const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

const initialMembers = [
  { id: 1, name: 'Ishaq', role: 'Workspace Owner', email: 'owner@nexora.demo' },
  { id: 2, name: 'Sarah', role: 'Designer', email: 'sarah@nexora.demo' },
  { id: 3, name: 'Alex', role: 'Developer', email: 'alex@nexora.demo' },
];

const initialMessages = [
  { id: 1, sender: 'Sarah', text: 'The homepage design is ready for review.', time: '09:30 AM' },
  { id: 2, sender: 'Alex', text: 'I have started working on the dashboard layout.', time: '10:15 AM' },
];

const menuItems = [
  { name: 'Overview', icon: '▦' },
  { name: 'Projects', icon: '◈' },
  { name: 'Tasks', icon: '✓' },
  { name: 'Calendar', icon: '▣' },
  { name: 'Team', icon: '♧' },
  { name: 'Messages', icon: '✉' },
  { name: 'AI Studio', icon: '✦' },
  { name: 'Activity History', icon: '◷' },
  { name: 'Usage Overview', icon: '▤' },
  { name: 'Workspace Management', icon: '⌘' },
  { name: 'Settings', icon: '⚙' },
];

const defaultSettings = {
  emailNotifications: true,
  taskReminders: true,
  weeklySummary: false,
};

const defaultWorkspace = {
  name: 'My Workspace',
  description: 'Your central place to manage projects, tasks and team collaboration.',
  timezone: 'Asia/Karachi',
};

function readLocalData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') return fallback;

    return Array.isArray(fallback)
      ? Array.isArray(parsed) ? parsed : fallback
      : !Array.isArray(parsed) ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

function unwrapList(result, key) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.data?.[key])) return result.data[key];
  return [];
}

function unwrapItem(result, key) {
  return result?.[key] || result?.data?.[key] || result?.data || result;
}

function normalizeProject(project) {
  return {
    ...project,
    status: {
      PLANNING: 'Planning',
      IN_PROGRESS: 'In Progress',
      ON_HOLD: 'Review',
      COMPLETED: 'Completed',
    }[project.status] || project.status || 'Planning',
    priority: String(project.priority || 'MEDIUM')
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase()),
    dueDate: project.dueDate ? String(project.dueDate).slice(0, 10) : '',
    progress: Number(project.progress || 0),
    client: project.client || 'Internal',
  };
}

function normalizeTask(task) {
  return {
    ...task,
    project: task.project?.name || 'General',
    done: task.status === 'COMPLETED',
    due: task.dueDate
      ? new Date(task.dueDate).toLocaleDateString()
      : 'No due date',
  };
}

function projectStatusToApi(status) {
  return {
    Planning: 'PLANNING',
    'In Progress': 'IN_PROGRESS',
    Review: 'ON_HOLD',
    Completed: 'COMPLETED',
  }[status] || 'PLANNING';
}

function Dashboard() {
  const [activeMenu, setActiveMenu] = useState('Overview');

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [members, setMembers] = useState(() =>
    readLocalData('nexora-dashboard-members', initialMembers)
  );
  const [messages, setMessages] = useState(() =>
    readLocalData('nexora-dashboard-messages', initialMessages)
  );
  const [events, setEvents] = useState(() =>
    readLocalData('nexora-dashboard-events', [
      { id: 1, title: 'Homepage design review', date: todayString },
    ])
  );

  // PROJECT STATES
  const [projectSearch, setProjectSearch] = useState('');
  const [projectInput, setProjectInput] = useState('');
  const [projectClientInput, setProjectClientInput] = useState('');
  const [projectDueDateInput, setProjectDueDateInput] = useState('');
  const [projectPriorityInput, setProjectPriorityInput] = useState('Medium');
  const [projectDescriptionInput, setProjectDescriptionInput] = useState('');
  const [showProjectForm, setShowProjectForm] = useState(false);

  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectClient, setEditProjectClient] = useState('');
  const [editProjectDueDate, setEditProjectDueDate] = useState('');
  const [editProjectPriority, setEditProjectPriority] = useState('Medium');
  const [editProjectDescription, setEditProjectDescription] = useState('');

  // TASK STATES
  const [taskInput, setTaskInput] = useState('');

  // MESSAGE STATES
  const [messageInput, setMessageInput] = useState('');
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editMessageInput, setEditMessageInput] = useState('');
  const [editedMessageIds, setEditedMessageIds] = useState([]);

  // OTHER STATES
  const [memberEmail, setMemberEmail] = useState('');
  const [eventInput, setEventInput] = useState('');
  const [eventDate, setEventDate] = useState(todayString);

  const [editingEventId, setEditingEventId] = useState(null);
  const [editEventTitle, setEditEventTitle] = useState('');
  const [editEventDate, setEditEventDate] = useState('');

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiDemoRuns, setAiDemoRuns] = useState(0);
  const [copied, setCopied] = useState(false);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to NEXORA', detail: 'Your workspace is ready.', read: false },
    { id: 2, title: 'Project update', detail: 'Your workspace is ready to use.', read: false },
  ]);

  const [settings, setSettings] = useState(() =>
    readLocalData('nexora-dashboard-settings', defaultSettings)
  );

  const [workspace, setWorkspace] = useState(() =>
    readLocalData('nexora-workspace-details', defaultWorkspace)
  );

  const [workspaceNameInput, setWorkspaceNameInput] = useState(workspace.name);
  const [workspaceDescriptionInput, setWorkspaceDescriptionInput] = useState(workspace.description);
  const [workspaceTimezoneInput, setWorkspaceTimezoneInput] = useState(workspace.timezone);
  const [workspaceSaved, setWorkspaceSaved] = useState(false);

  const [activityHistory, setActivityHistory] = useState(() =>
    readLocalData('nexora-activity-history', [])
  );

  const [dateRange, setDateRange] = useState('30');

  // SAVE LOCAL DATA
  useEffect(() => {
    localStorage.setItem('nexora-dashboard-members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('nexora-dashboard-messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('nexora-dashboard-events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('nexora-dashboard-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('nexora-workspace-details', JSON.stringify(workspace));
  }, [workspace]);

  useEffect(() => {
    localStorage.setItem('nexora-activity-history', JSON.stringify(activityHistory));
  }, [activityHistory]);

  // LOAD BACKEND PROJECTS AND TASKS
  useEffect(() => {
    let isMounted = true;

    async function loadWorkspaceData() {
      setLoadingData(true);

      try {
        const [projectResult, taskResult] = await Promise.all([
          getProjects(),
          getTasks(),
        ]);

        if (!isMounted) return;

        const projectData = unwrapList(projectResult, 'projects');
        const taskData = unwrapList(taskResult, 'tasks');

        setProjects(projectData.map(normalizeProject));
        setTasks(taskData.map(normalizeTask));
      } catch (error) {
        console.error('Could not load projects and tasks:', error);
        if (isMounted) {
          alert(error.message || 'Could not load projects and tasks.');
        }
      } finally {
        if (isMounted) setLoadingData(false);
      }
    }

    loadWorkspaceData();

    return () => {
      isMounted = false;
    };
  }, []);

  // ACTIVITY HISTORY
  const logActivity = (action, detail) => {
    const activity = {
      id: createUniqueId(),
      action,
      detail,
      date: new Date().toISOString(),
    };

    setActivityHistory((current) => [activity, ...current].slice(0, 100));
  };

  const clearActivityHistory = () => {
    if (!activityHistory.length) return;

    if (window.confirm('Are you sure you want to clear your activity history?')) {
      setActivityHistory([]);
    }
  };

  // CALCULATIONS
  const completedTasks = tasks.filter((task) => task.done).length;
  const pendingTasks = tasks.length - completedTasks;
  const unreadCount = notifications.filter((item) => !item.read).length;

  const activeProjects = projects.filter(
    (project) => project.status === 'In Progress'
  ).length;

  const filteredProjects = projects.filter((project) =>
    `${project.name} ${project.client} ${project.description || ''} ${project.priority || ''}`
      .toLowerCase()
      .includes(projectSearch.toLowerCase())
  );

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [calendarMonth]);

  const monthLabel = calendarMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const eventsForDay = (day) => {
    if (!day) return [];

    const date = [
      calendarMonth.getFullYear(),
      String(calendarMonth.getMonth() + 1).padStart(2, '0'),
      String(day).padStart(2, '0'),
    ].join('-');

    return events.filter((event) => event.date === date);
  };

  const changeMenu = (name) => {
    setActiveMenu(name);
    setNotificationsOpen(false);
  };

  // PROJECT FUNCTIONS
  const resetProjectForm = () => {
    setProjectInput('');
    setProjectClientInput('');
    setProjectDueDateInput('');
    setProjectPriorityInput('Medium');
    setProjectDescriptionInput('');
    setShowProjectForm(false);
  };

  const addProject = async (e) => {
    e.preventDefault();

    const name = projectInput.trim();
    if (name.length < 2) {
      alert('Project name must contain at least 2 characters.');
      return;
    }

    try {
      const result = await createProject({
        name,
        client: projectClientInput.trim() || 'Internal',
        status: 'PLANNING',
        progress: 0,
        priority: projectPriorityInput.toUpperCase(),
        description: projectDescriptionInput.trim(),
        dueDate: projectDueDateInput
          ? new Date(`${projectDueDateInput}T12:00:00`).toISOString()
          : undefined,
      });

      const createdProject = normalizeProject(
        unwrapItem(result, 'project')
      );

      if (!createdProject?.id) {
        throw new Error('Project was created but the API response was invalid.');
      }

      setProjects((current) => [createdProject, ...current]);
      logActivity('Project created', `Created project "${name}".`);
      resetProjectForm();
    } catch (error) {
      console.error('Project creation failed:', error);
      alert(error.message || 'Could not create project.');
    }
  };

  const startEditProject = (project) => {
    setEditingProjectId(project.id);
    setEditProjectName(project.name || '');
    setEditProjectClient(project.client || '');
    setEditProjectDueDate(project.dueDate || '');
    setEditProjectPriority(project.priority || 'Medium');
    setEditProjectDescription(project.description || '');
  };

  const cancelEditProject = () => {
    setEditingProjectId(null);
    setEditProjectName('');
    setEditProjectClient('');
    setEditProjectDueDate('');
    setEditProjectPriority('Medium');
    setEditProjectDescription('');
  };

  const saveProjectEdit = async (id) => {
    const name = editProjectName.trim();

    if (name.length < 2) {
      alert('Project name must contain at least 2 characters.');
      return;
    }

    try {
      const result = await updateProject(id, {
        name,
        client: editProjectClient.trim() || 'Internal',
        description: editProjectDescription.trim(),
        priority: editProjectPriority.toUpperCase(),
        dueDate: editProjectDueDate
          ? new Date(`${editProjectDueDate}T12:00:00`).toISOString()
          : null,
      });

      const updatedProject = normalizeProject(
        unwrapItem(result, 'project')
      );

      setProjects((current) =>
        current.map((project) =>
          project.id === id ? { ...project, ...updatedProject } : project
        )
      );

      logActivity('Project updated', `Updated project "${name}".`);
      cancelEditProject();
    } catch (error) {
      console.error('Project update failed:', error);
      alert(error.message || 'Could not update project.');
    }
  };

  const deleteProject = async (id) => {
    const project = projects.find((item) => item.id === id);
    if (!project) return;

    if (!window.confirm(`Delete project "${project.name}"?`)) return;

    try {
      await deleteProjectApi(id);
      setProjects((current) => current.filter((item) => item.id !== id));

      // Tasks belonging to a deleted project may become general tasks
      setTasks((current) =>
        current.map((task) =>
          task.projectId === id
            ? { ...task, projectId: null, project: 'General' }
            : task
        )
      );

      logActivity('Project deleted', `Deleted project "${project.name}".`);

      if (editingProjectId === id) cancelEditProject();
    } catch (error) {
      console.error('Project deletion failed:', error);
      alert(error.message || 'Could not delete project.');
    }
  };

  const updateProjectStatus = async (id, status) => {
    try {
      const result = await updateProject(id, {
        status: projectStatusToApi(status),
      });

      const updated = unwrapItem(result, 'project');

      setProjects((current) =>
        current.map((project) =>
          project.id === id
            ? { ...project, ...normalizeProject({ ...project, ...updated, status: updated?.status || projectStatusToApi(status) }) }
            : project
        )
      );

      logActivity('Project status updated', `Changed project status to "${status}".`);
    } catch (error) {
      console.error('Project status update failed:', error);
      alert(error.message || 'Could not update project status.');
    }
  };

  const updateProjectProgress = async (id, value) => {
    const progress = Number(value);
    const previous = projects.find((item) => item.id === id);
    if (!previous) return;

    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, progress } : project
      )
    );

    try {
      await updateProject(id, { progress });
    } catch (error) {
      setProjects((current) =>
        current.map((project) =>
          project.id === id ? { ...project, progress: previous.progress } : project
        )
      );
      console.error('Project progress update failed:', error);
      alert(error.message || 'Could not update project progress.');
    }
  };

  // TASK FUNCTIONS
  const addTask = async (e) => {
    e.preventDefault();

    const title = taskInput.trim();

    if (title.length < 2) {
      alert('Task title must contain at least 2 characters.');
      return;
    }

    try {
      const result = await createTask({
        title,
        status: 'TODO',
        priority: 'MEDIUM',
      });

      const createdTask = normalizeTask(unwrapItem(result, 'task'));

      if (!createdTask?.id) {
        throw new Error('Task was created but the API response was invalid.');
      }

      setTasks((current) => [createdTask, ...current]);
      setTaskInput('');
      logActivity('Task created', `Created task "${title}".`);
    } catch (error) {
      console.error('Task creation failed:', error);
      alert(error.message || 'Could not create task.');
    }
  };

  const toggleTask = async (id) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    const nextStatus = task.done ? 'TODO' : 'COMPLETED';

    setTasks((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, done: !task.done, status: nextStatus }
          : item
      )
    );

    try {
      const result = await updateTask(id, { status: nextStatus });
      const updated = unwrapItem(result, 'task');

      if (updated?.id) {
        setTasks((current) =>
          current.map((item) =>
            item.id === id ? normalizeTask(updated) : item
          )
        );
      }

      logActivity(
        'Task updated',
        `${task.title} marked ${nextStatus === 'COMPLETED' ? 'completed' : 'pending'}.`
      );
    } catch (error) {
      setTasks((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, done: task.done, status: task.status }
            : item
        )
      );
      console.error('Task update failed:', error);
      alert(error.message || 'Could not update task.');
    }
  };

  const deleteTask = async (id) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    if (!window.confirm(`Delete task "${task.title}"?`)) return;

    try {
      await deleteTaskApi(id);
      setTasks((current) => current.filter((item) => item.id !== id));
      logActivity('Task deleted', `Deleted task "${task.title}".`);
    } catch (error) {
      console.error('Task deletion failed:', error);
      alert(error.message || 'Could not delete task.');
    }
  };

  // CALENDAR FUNCTIONS
  const addEvent = (e) => {
    e.preventDefault();

    if (!eventInput.trim() || !eventDate) return;

    const newEvent = {
      id: createUniqueId(),
      title: eventInput.trim(),
      date: eventDate,
    };

    setEvents((current) => [...current, newEvent]);
    logActivity('Calendar event added', `Added "${newEvent.title}".`);
    setEventInput('');
    setEventDate(todayString);
  };

  const startEditEvent = (event) => {
    setEditingEventId(event.id);
    setEditEventTitle(event.title);
    setEditEventDate(event.date);
  };

  const cancelEditEvent = () => {
    setEditingEventId(null);
    setEditEventTitle('');
    setEditEventDate('');
  };

  const saveEventEdit = (id) => {
    if (!editEventTitle.trim() || !editEventDate) return;

    setEvents((current) =>
      current.map((event) =>
        event.id === id
          ? { ...event, title: editEventTitle.trim(), date: editEventDate }
          : event
      )
    );

    logActivity('Calendar event updated', `Updated "${editEventTitle}".`);
    cancelEditEvent();
  };

  const deleteEvent = (id) => {
    if (!window.confirm('Delete this calendar event?')) return;

    setEvents((current) => current.filter((event) => event.id !== id));
    logActivity('Calendar event deleted', 'Deleted a calendar event.');
  };

  // TEAM FUNCTIONS
  const addMember = (e) => {
    e.preventDefault();

    const email = memberEmail.trim().toLowerCase();
    if (!email) return;

    if (members.some((member) => member.email.toLowerCase() === email)) {
      alert('This member is already in the workspace.');
      return;
    }

    const name = email.split('@')[0];

    setMembers((current) => [
      ...current,
      {
        id: createUniqueId(),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        role: 'Invited Member',
        email,
      },
    ]);

    setMemberEmail('');
    logActivity('Team member added', `Added ${email} to the local workspace.`);
  };

  const updateMemberRole = (id, role) => {
    setMembers((current) =>
      current.map((member) =>
        member.id === id ? { ...member, role } : member
      )
    );
    logActivity('Team role updated', `Changed a team member role to ${role}.`);
  };

  const removeMember = (id) => {
    const member = members.find((item) => item.id === id);
    if (!member) return;

    if (!window.confirm(`Remove ${member.name} from this demo workspace?`)) return;

    setMembers((current) => current.filter((item) => item.id !== id));
    logActivity('Team member removed', `Removed ${member.email}.`);
  };

  // MESSAGE FUNCTIONS
  const sendMessage = (e) => {
    e.preventDefault();

    if (!messageInput.trim()) return;

    const message = {
      id: createUniqueId(),
      sender: 'You',
      text: messageInput.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((current) => [...current, message]);
    setMessageInput('');
    logActivity('Message sent', 'Added a message to the local demo conversation.');
  };

  const startEditMessage = (message) => {
    setEditingMessageId(message.id);
    setEditMessageInput(message.text);
  };

  const cancelEditMessage = () => {
    setEditingMessageId(null);
    setEditMessageInput('');
  };

  const saveEditedMessage = (id) => {
    if (!editMessageInput.trim()) return;

    setMessages((current) =>
      current.map((message) =>
        message.id === id
          ? { ...message, text: editMessageInput.trim() }
          : message
      )
    );

    setEditedMessageIds((current) =>
      current.includes(id) ? current : [...current, id]
    );

    logActivity('Message edited', 'Edited a workspace demo message.');
    cancelEditMessage();
  };

  const deleteMessage = (id) => {
    setMessages((current) => current.filter((message) => message.id !== id));
    logActivity('Message deleted', 'Deleted a workspace demo message.');
  };

  // AI STUDIO DEMO
  const runAI = (e) => {
    e.preventDefault();

    const prompt = aiPrompt.trim();
    if (!prompt) return;

    setAiResponse(
      `This is a sample NEXORA AI Studio response.\n\nYour request: "${prompt}"\n\nSuggested next steps:\n1. Define the objective and expected outcome.\n2. Break the work into smaller tasks.\n3. Set priorities and deadlines.\n4. Review progress regularly.\n\nNote: This is a frontend demonstration. No real AI provider is connected yet.`
    );

    setAiDemoRuns((current) => current + 1);
    setCopied(false);
    logActivity('AI Studio demo used', 'Generated a sample AI response.');
  };

  const handleCopyResponse = async () => {
    try {
      await navigator.clipboard.writeText(aiResponse);
      setCopied(true);
    } catch {
      alert('Could not copy the response. Please copy it manually.');
    }
  };

  // WORKSPACE FUNCTIONS
  const saveWorkspace = (e) => {
    e.preventDefault();

    const updated = {
      name: workspaceNameInput.trim(),
      description: workspaceDescriptionInput.trim(),
      timezone: workspaceTimezoneInput,
    };

    setWorkspace(updated);
    setWorkspaceSaved(true);
    logActivity('Workspace updated', 'Updated workspace details.');
  };

  const resetWorkspaceForm = () => {
    setWorkspaceNameInput(workspace.name);
    setWorkspaceDescriptionInput(workspace.description);
    setWorkspaceTimezoneInput(workspace.timezone);
    setWorkspaceSaved(false);
  };

  // NOTIFICATION FUNCTIONS
  const markAllRead = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  };

  const markNotificationRead = (id) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  // OVERVIEW
  const renderOverview = () => (
    <div className="nex-dashboard-overview">
      <div className="nex-dashboard-stats-grid">
        <article className="nex-dashboard-stat-card">
          <span>◈</span>
          <small>Total Projects</small>
          <strong>{projects.length}</strong>
          <p>{activeProjects} currently in progress</p>
        </article>

        <article className="nex-dashboard-stat-card">
          <span>✓</span>
          <small>Total Tasks</small>
          <strong>{tasks.length}</strong>
          <p>{pendingTasks} tasks pending</p>
        </article>

        <article className="nex-dashboard-stat-card">
          <span>♧</span>
          <small>Team Members</small>
          <strong>{members.length}</strong>
          <p>Workspace members</p>
        </article>

        <article className="nex-dashboard-stat-card">
          <span>▣</span>
          <small>Completed Tasks</small>
          <strong>{completedTasks}</strong>
          <p>{tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0}% completion rate</p>
        </article>
      </div>

      <div className="nex-dashboard-card nex-dashboard-full-card">
        <div className="nex-dashboard-card-heading">
          <div>
            <h3>Recent Projects</h3>
            <p>Your latest workspace projects.</p>
          </div>
          <button type="button" onClick={() => changeMenu('Projects')}>View Projects</button>
        </div>

        {projects.slice(0, 5).map((project) => (
          <article className="nex-dashboard-data-row" key={project.id}>
            <div className="nex-dashboard-data-main">
              <strong>{project.name}</strong>
              <small>{project.client} · {project.status}</small>
              <div className="nex-dashboard-progress-track">
                <span style={{ width: `${project.progress}%` }} />
              </div>
              <small>{project.progress}% complete</small>
            </div>
          </article>
        ))}

        {!projects.length && (
          <p className="nex-dashboard-empty">No projects yet. Create your first project.</p>
        )}
      </div>

      <div className="nex-dashboard-card nex-dashboard-full-card">
        <div className="nex-dashboard-card-heading">
          <div>
            <h3>Recent Tasks</h3>
            <p>Your latest tasks and their completion status.</p>
          </div>
          <button type="button" onClick={() => changeMenu('Tasks')}>View Tasks</button>
        </div>

        {tasks.slice(0, 5).map((task) => (
          <article className="nex-dashboard-task-row" key={task.id}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task.id)}
              />
              <span className={task.done ? 'is-complete' : ''}>
                <strong>{task.title}</strong>
                <small>{task.project} · {task.due}</small>
              </span>
            </label>
          </article>
        ))}

        {!tasks.length && (
          <p className="nex-dashboard-empty">No tasks yet.</p>
        )}
      </div>
    </div>
  );

  // PROJECTS
  const renderProjects = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Your Projects</h3>
          <p>Create, edit and manage your projects, deadlines and priorities.</p>
        </div>
        <span>{projects.length} total</span>
      </div>

      <form
        className="nex-dashboard-form-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (projectInput.trim()) setShowProjectForm(true);
        }}
      >
        <input
          value={projectInput}
          onChange={(e) => setProjectInput(e.target.value)}
          placeholder="Enter a new project name..."
          aria-label="New project name"
          required
        />
        <button type="submit">Add Project</button>
      </form>

      {showProjectForm && (
        <form
          className="nex-dashboard-stack-form"
          onSubmit={addProject}
          style={{
            marginTop: '18px',
            marginBottom: '20px',
            padding: '20px',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            background: 'var(--surface)',
          }}
        >
          <div>
            <h3>New Project Details</h3>
            <p>Add the deadline, priority and important project information.</p>
          </div>

          <label>
            Project Name *
            <input value={projectInput} onChange={(e) => setProjectInput(e.target.value)} required />
          </label>

          <label>
            Client / Team
            <input value={projectClientInput} onChange={(e) => setProjectClientInput(e.target.value)} placeholder="Client or team name" />
          </label>

          <label>
            Due Date
            <input type="date" value={projectDueDateInput} onChange={(e) => setProjectDueDateInput(e.target.value)} />
          </label>

          <label>
            Priority
            <select value={projectPriorityInput} onChange={(e) => setProjectPriorityInput(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </label>

          <label>
            Project Description
            <textarea rows="4" value={projectDescriptionInput} onChange={(e) => setProjectDescriptionInput(e.target.value)} />
          </label>

          <div className="nex-dashboard-ai-actions">
            <button type="submit">Create Project</button>
            <button type="button" onClick={resetProjectForm}>Cancel</button>
          </div>
        </form>
      )}

      <input
        className="nex-dashboard-search"
        value={projectSearch}
        onChange={(e) => setProjectSearch(e.target.value)}
        placeholder="Search projects..."
        aria-label="Search projects"
      />

      <div className="nex-dashboard-data-list">
        {filteredProjects.map((project) => {
          const priority = project.priority || 'Medium';

          const priorityStyle = {
            Low: { color: '#16845b', background: '#e6f7ef' },
            Medium: { color: '#a66a12', background: '#fff3d9' },
            High: { color: '#d34b55', background: '#ffeaec' },
            Urgent: { color: '#b42318', background: '#fee4e2' },
          }[priority] || { color: '#a66a12', background: '#fff3d9' };

          return (
            <article className="nex-dashboard-data-row" key={project.id}>
              <div className="nex-dashboard-data-main">
                {editingProjectId === project.id ? (
                  <div className="nex-project-edit-form">
                    <input value={editProjectName} onChange={(e) => setEditProjectName(e.target.value)} placeholder="Project name" />
                    <input value={editProjectClient} onChange={(e) => setEditProjectClient(e.target.value)} placeholder="Client name" />

                    <label>
                      Due Date
                      <input type="date" value={editProjectDueDate} onChange={(e) => setEditProjectDueDate(e.target.value)} />
                    </label>

                    <label>
                      Priority
                      <select value={editProjectPriority} onChange={(e) => setEditProjectPriority(e.target.value)}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </label>

                    <label>
                      Description
                      <textarea rows="4" value={editProjectDescription} onChange={(e) => setEditProjectDescription(e.target.value)} />
                    </label>

                    <div className="nex-project-action-buttons">
                      <button type="button" onClick={() => saveProjectEdit(project.id)}>Save Changes</button>
                      <button type="button" onClick={cancelEditProject}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <strong>{project.name}</strong>
                      <span style={{
                        color: priorityStyle.color,
                        background: priorityStyle.background,
                        padding: '5px 11px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}>
                        {priority} Priority
                      </span>
                    </div>

                    <small>{project.client || 'Internal'}</small>
                    <p style={{ margin: '10px 0', color: 'var(--muted)', fontSize: '13px', lineHeight: 1.6 }}>
                      {project.description || 'No project description added yet.'}
                    </p>

                    <small>
                      Due Date: {project.dueDate
                        ? new Date(`${project.dueDate}T00:00:00`).toLocaleDateString()
                        : 'Not set'}
                    </small>
                  </>
                )}

                <div className="nex-dashboard-progress-track">
                  <span style={{ width: `${project.progress}%` }} />
                </div>

                <div className="nex-project-progress-control">
                  <label>Progress: <strong>{project.progress}%</strong></label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={project.progress}
                    onChange={(e) => updateProjectProgress(project.id, e.target.value)}
                    aria-label={`Update progress for ${project.name}`}
                  />
                </div>
              </div>

              <div className="nex-project-management-actions">
                <select
                  value={project.status}
                  onChange={(e) => updateProjectStatus(project.id, e.target.value)}
                  aria-label={`Status for ${project.name}`}
                >
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                </select>

                <button type="button" onClick={() => startEditProject(project)} disabled={editingProjectId !== null && editingProjectId !== project.id}>Edit</button>
                <button type="button" className="nex-dashboard-delete-btn" onClick={() => deleteProject(project.id)}>Delete</button>
              </div>
            </article>
          );
        })}

        {!filteredProjects.length && (
          <p className="nex-dashboard-empty">No matching projects found.</p>
        )}
      </div>
    </div>
  );

  // TASKS
  const renderTasks = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Task Manager</h3>
          <p>Keep track of your daily work.</p>
        </div>
        <span>{pendingTasks} pending</span>
      </div>

      <form className="nex-dashboard-form-row" onSubmit={addTask}>
        <input
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          placeholder="Write a task..."
          aria-label="New task"
          required
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="nex-dashboard-data-list">
        {tasks.map((task) => (
          <article className="nex-dashboard-task-row" key={task.id}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
              <span className={task.done ? 'is-complete' : ''}>
                <strong>{task.title}</strong>
                <small>{task.project} · {task.due}</small>
              </span>
            </label>

            <button type="button" className="nex-dashboard-delete-btn" onClick={() => deleteTask(task.id)}>
              Delete
            </button>
          </article>
        ))}

        {!tasks.length && (
          <p className="nex-dashboard-empty">No tasks yet. Add your first task.</p>
        )}
      </div>
    </div>
  );

  // CALENDAR
  const renderCalendar = () => (
    <div className="nex-dashboard-calendar-layout">
      <section className="nex-dashboard-card">
        <div className="nex-dashboard-card-heading">
          <div>
            <h3>Project Calendar</h3>
            <p>Plan and review your scheduled events.</p>
          </div>
        </div>

        <div className="nex-dashboard-calendar-controls">
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}>←</button>
          <strong>{monthLabel}</strong>
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}>→</button>
        </div>

        <div className="nex-dashboard-calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <span className="nex-dashboard-calendar-weekday" key={day}>{day}</span>
          ))}

          {calendarDays.map((day, index) => {
            const dayEvents = eventsForDay(day);
            const isToday =
              day === today.getDate() &&
              calendarMonth.getMonth() === today.getMonth() &&
              calendarMonth.getFullYear() === today.getFullYear();

            return (
              <div
                className={`nex-dashboard-calendar-day ${isToday ? 'today' : ''} ${!day ? 'empty' : ''}`}
                key={`${calendarMonth.getMonth()}-${index}`}
              >
                {day && <span>{day}</span>}
                {dayEvents.map((event) => (
                  <small key={event.id} title={event.title}>{event.title}</small>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section className="nex-dashboard-card">
        <div className="nex-dashboard-card-heading">
          <div>
            <h3>Add Calendar Event</h3>
            <p>Schedule a project milestone or meeting.</p>
          </div>
        </div>

        <form className="nex-dashboard-stack-form" onSubmit={addEvent}>
          <label>
            Event title
            <input value={eventInput} onChange={(e) => setEventInput(e.target.value)} placeholder="e.g. Client meeting" required />
          </label>
          <label>
            Event date
            <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
          </label>
          <button type="submit">Add Event</button>
        </form>

        <div className="nex-dashboard-upcoming">
          <h4>Upcoming / Scheduled Events</h4>

          {events.slice().sort((a, b) => a.date.localeCompare(b.date)).map((event) => (
            <div className="nex-dashboard-event-row" key={event.id}>
              {editingEventId === event.id ? (
                <form className="nex-dashboard-event-edit-form" onSubmit={(e) => {
                  e.preventDefault();
                  saveEventEdit(event.id);
                }}>
                  <label>
                    Event title
                    <input value={editEventTitle} onChange={(e) => setEditEventTitle(e.target.value)} required />
                  </label>
                  <label>
                    Event date
                    <input type="date" value={editEventDate} onChange={(e) => setEditEventDate(e.target.value)} required />
                  </label>
                  <div className="nex-dashboard-ai-actions">
                    <button type="submit">Save Changes</button>
                    <button type="button" onClick={cancelEditEvent}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="nex-dashboard-event-info">
                    <span>{event.title}</span>
                    <small>{event.date}</small>
                  </div>
                  <div className="nex-dashboard-event-actions">
                    <button type="button" onClick={() => startEditEvent(event)} disabled={editingEventId !== null}>Edit</button>
                    <button type="button" className="nex-dashboard-delete-btn" onClick={() => deleteEvent(event.id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}

          {!events.length && <p>No events scheduled yet.</p>}
        </div>
      </section>
    </div>
  );

  // TEAM
  const renderTeam = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Workspace Team</h3>
          <p>Manage your local demo workspace members.</p>
        </div>
        <span>{members.length} members</span>
      </div>

      <form className="nex-dashboard-form-row" onSubmit={addMember}>
        <input type="email" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} placeholder="Enter email address to invite..." required />
        <button type="submit">Add Member</button>
      </form>

      <div className="nex-dashboard-data-list">
        {members.map((member) => (
          <article className="nex-dashboard-member-row" key={member.id}>
            <span className="nex-dashboard-avatar">{member.name.charAt(0).toUpperCase()}</span>
            <div>
              <strong>{member.name}</strong>
              <small>{member.email}</small>
            </div>

            <div className="nex-dashboard-member-actions">
              <select className="nex-dashboard-role-select" value={member.role} onChange={(e) => updateMemberRole(member.id, e.target.value)}>
                <option value="Workspace Owner">Workspace Owner</option>
                <option value="Designer">Designer</option>
                <option value="Developer">Developer</option>
                <option value="Invited Member">Invited Member</option>
                <option value="Member">Member</option>
                <option value="Editor">Editor</option>
                <option value="Admin">Admin</option>
              </select>
              <button type="button" className="nex-dashboard-delete-btn" onClick={() => removeMember(member.id)}>Remove</button>
            </div>
          </article>
        ))}

        {!members.length && <p className="nex-dashboard-empty">No team members yet.</p>}
      </div>
    </div>
  );

  // MESSAGES
  const renderMessages = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Workspace Messages</h3>
          <p>Local conversation preview. Messages are not sent to other users.</p>
        </div>
        <span>DEMO</span>
      </div>

      <div className="nex-dashboard-chat">
        {messages.map((message) => (
          <div className={`nex-dashboard-message ${message.sender === 'You' ? 'own' : ''}`} key={message.id}>
            <strong>{message.sender}</strong>

            {editingMessageId === message.id ? (
              <div className="nex-dashboard-edit-message">
                <textarea value={editMessageInput} onChange={(e) => setEditMessageInput(e.target.value)} rows="3" />
                <div className="nex-dashboard-ai-actions">
                  <button type="button" onClick={() => saveEditedMessage(message.id)} disabled={!editMessageInput.trim()}>Save</button>
                  <button type="button" onClick={cancelEditMessage}>Cancel</button>
                </div>
              </div>
            ) : (
              <p>{message.text}</p>
            )}

            <small>{message.time}</small>

            {message.sender === 'You' && editingMessageId !== message.id && (
              <div className="nex-dashboard-ai-actions">
                {editedMessageIds.includes(message.id) ? (
                  <span className="nex-dashboard-edited-label">✓ Edited</span>
                ) : (
                  <button type="button" onClick={() => startEditMessage(message)}>Edit</button>
                )}
                <button type="button" className="nex-dashboard-delete-btn" onClick={() => deleteMessage(message.id)}>Delete</button>
              </div>
            )}

            {message.sender !== 'You' && (
              <button type="button" className="nex-dashboard-delete-btn" onClick={() => deleteMessage(message.id)}>Delete</button>
            )}
          </div>
        ))}

        {!messages.length && <p>No messages yet.</p>}
      </div>

      <form className="nex-dashboard-form-row" onSubmit={sendMessage}>
        <input value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder="Write a message..." />
        <button type="submit">Send</button>
      </form>
    </div>
  );

  // AI STUDIO
  const renderAIStudio = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card nex-dashboard-ai">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>AI Studio</h3>
          <p>Explore a sample AI workspace interface.</p>
        </div>
        <span>PREVIEW</span>
      </div>

      <form className="nex-dashboard-stack-form" onSubmit={runAI}>
        <label>
          What would you like help with?
          <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Example: Help me plan a website redesign project..." rows="5" required />
        </label>
        <button type="submit">Generate Demo Response</button>
      </form>

      {aiResponse && (
        <div className="nex-dashboard-ai-response">
          <strong>Sample response</strong>
          <p style={{ whiteSpace: 'pre-line' }}>{aiResponse}</p>
          <div className="nex-dashboard-ai-actions">
            <button type="button" className="nex-ai-copy-btn" onClick={handleCopyResponse}>{copied ? 'Copied! ✓' : 'Copy Response'}</button>
            <button type="button" className="nex-ai-clear-btn" onClick={() => { setAiResponse(''); setCopied(false); }}>Clear Response</button>
          </div>
        </div>
      )}

      <p className="nex-dashboard-demo-note">
        This is a frontend preview only. Real AI generation will require a backend integration and an AI provider.
      </p>
    </div>
  );

  // ACTIVITY HISTORY
  const renderActivityHistory = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Activity History</h3>
          <p>A timeline of actions performed in this browser workspace.</p>
        </div>
        <span>{activityHistory.length} activities</span>
      </div>

      <div className="nex-dashboard-history-summary">
        <div>
          <strong>{activityHistory.length}</strong>
          <span>Recorded activities</span>
        </div>
        <div>
          <strong>{activityHistory.filter((item) => new Date(item.date).toDateString() === new Date().toDateString()).length}</strong>
          <span>Activities today</span>
        </div>
      </div>

      <div className="nex-dashboard-history-list">
        {activityHistory.map((item) => (
          <article className="nex-dashboard-history-item" key={item.id}>
            <span className="nex-dashboard-history-icon">✦</span>
            <div>
              <strong>{item.action}</strong>
              <p>{item.detail}</p>
              <small>{new Date(item.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</small>
            </div>
          </article>
        ))}

        {!activityHistory.length && (
          <div className="nex-dashboard-empty-state">
            <span>◷</span>
            <h4>No activity recorded yet</h4>
            <p>When you create projects, update tasks or manage your workspace, those actions will appear here.</p>
          </div>
        )}
      </div>

      {activityHistory.length > 0 && (
        <div className="nex-dashboard-history-footer">
          <button type="button" className="nex-dashboard-delete-btn" onClick={clearActivityHistory}>Clear History</button>
          <small>History is stored locally in this browser.</small>
        </div>
      )}
    </div>
  );

  // USAGE OVERVIEW
  const renderUsageOverview = () => {
    const usageItems = [
      { label: 'Projects created', value: projects.length, icon: '◈' },
      { label: 'Tasks created', value: tasks.length, icon: '✓' },
      { label: 'Team members', value: members.length, icon: '♧' },
      { label: 'Calendar events', value: events.length, icon: '▣' },
      { label: 'Messages in workspace', value: messages.length, icon: '✉' },
      { label: 'AI Studio demo runs', value: aiDemoRuns, icon: '✦' },
    ];

    return (
      <div className="nex-dashboard-card nex-dashboard-full-card">
        <div className="nex-dashboard-card-heading">
          <div>
            <h3>Usage Overview</h3>
            <p>A snapshot of activity and resources in your workspace.</p>
          </div>
          <span>DEMO DATA</span>
        </div>

        <div className="nex-dashboard-usage-notice">
          <strong>Workspace statistics</strong>
          <p>These numbers are calculated from your current workspace. They are not actual AI provider usage, billing or API consumption.</p>
        </div>

        <div className="nex-dashboard-usage-grid">
          {usageItems.map((item) => (
            <article className="nex-dashboard-usage-card" key={item.label}>
              <div className="nex-dashboard-usage-top">
                <span>{item.label}</span>
                <span className="nex-dashboard-stat-icon">{item.icon}</span>
              </div>
              <strong>{item.value}</strong>
              <small>Current workspace total</small>
            </article>
          ))}
        </div>

        <div className="nex-dashboard-usage-progress">
          <div className="nex-dashboard-card-heading">
            <div>
              <h3>Task Completion</h3>
              <p>Completed tasks compared with all current tasks.</p>
            </div>
            <strong>{tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0}%</strong>
          </div>

          <div className="nex-dashboard-progress-track">
            <span style={{ width: `${tasks.length ? completedTasks / tasks.length * 100 : 0}%` }} />
          </div>

          <small>{completedTasks} completed out of {tasks.length} tasks</small>
        </div>

        <p className="nex-dashboard-demo-note">
          Actual AI credits, token usage, storage limits and subscription usage will be connected during the backend and billing phase.
        </p>
      </div>
    );
  };

  // WORKSPACE MANAGEMENT
  const renderWorkspaceManagement = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Workspace Management</h3>
          <p>Customize the basic details of your NEXORA workspace.</p>
        </div>
        <span>LOCAL</span>
      </div>

      <div className="nex-dashboard-workspace-preview">
        <div className="nex-dashboard-workspace-symbol">✦</div>
        <div>
          <strong>{workspace.name}</strong>
          <p>{workspace.description || 'No workspace description added.'}</p>
          <small>Workspace profile preview</small>
        </div>
      </div>

      <form className="nex-dashboard-stack-form" onSubmit={saveWorkspace}>
        <label>
          Workspace name
          <input value={workspaceNameInput} onChange={(e) => setWorkspaceNameInput(e.target.value)} maxLength={60} required />
        </label>

        <label>
          Workspace description
          <textarea value={workspaceDescriptionInput} onChange={(e) => setWorkspaceDescriptionInput(e.target.value)} rows="4" maxLength={250} />
        </label>

        <label>
          Time zone
          <select value={workspaceTimezoneInput} onChange={(e) => setWorkspaceTimezoneInput(e.target.value)}>
            <option value="Asia/Karachi">Pakistan Standard Time (Asia/Karachi)</option>
            <option value="Asia/Dubai">Gulf Standard Time (Asia/Dubai)</option>
            <option value="Europe/London">United Kingdom (Europe/London)</option>
            <option value="America/New_York">Eastern Time (America/New_York)</option>
            <option value="America/Los_Angeles">Pacific Time (America/Los_Angeles)</option>
            <option value="Asia/Kolkata">India Standard Time (Asia/Kolkata)</option>
            <option value="UTC">Coordinated Universal Time (UTC)</option>
          </select>
        </label>

        <div className="nex-dashboard-workspace-actions">
          <button type="submit">{workspaceSaved ? 'Saved ✓' : 'Save Workspace'}</button>
          <button type="button" onClick={resetWorkspaceForm}>Reset Changes</button>
        </div>
      </form>

      <p className="nex-dashboard-demo-note">
        Workspace details are saved in this browser. Shared workspace accounts, invitations and cloud synchronization require backend support.
      </p>
    </div>
  );

  // SETTINGS
  const renderSettings = () => (
    <div className="nex-dashboard-card nex-dashboard-full-card">
      <div className="nex-dashboard-card-heading">
        <div>
          <h3>Workspace Settings</h3>
          <p>Manage your local notification preferences.</p>
        </div>
        <span>LOCAL</span>
      </div>

      <div className="nex-dashboard-settings-list">
        {[
          ['emailNotifications', 'Email notifications', 'Receive workspace update notifications.'],
          ['taskReminders', 'Task reminders', 'Keep task reminders enabled in this demo.'],
          ['weeklySummary', 'Weekly summary', 'Enable a weekly workspace summary preference.'],
        ].map(([key, title, description]) => (
          <label className="nex-dashboard-setting-row" key={key}>
            <span>
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <input
              type="checkbox"
              checked={Boolean(settings[key])}
              onChange={(e) => {
                setSettings((current) => ({
                  ...current,
                  [key]: e.target.checked,
                }));
                logActivity('Settings updated', `${title} ${e.target.checked ? 'enabled' : 'disabled'}.`);
              }}
            />
          </label>
        ))}
      </div>

      <p className="nex-dashboard-demo-note">
        These preferences are saved in this browser. Account-wide settings and synchronization require backend support.
      </p>
    </div>
  );

  // ACTIVE SECTION
  const renderActiveSection = () => {
    switch (activeMenu) {
      case 'Projects':
        return renderProjects();
      case 'Tasks':
        return renderTasks();
      case 'Calendar':
        return renderCalendar();
      case 'Team':
        return renderTeam();
      case 'Messages':
        return renderMessages();
      case 'AI Studio':
        return renderAIStudio();
      case 'Activity History':
        return renderActivityHistory();
      case 'Usage Overview':
        return renderUsageOverview();
      case 'Workspace Management':
        return renderWorkspaceManagement();
      case 'Settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="nex-dashboard">
      <aside className="nex-dashboard-sidebar">
        <a href="/" className="nex-dashboard-brand">
          <span>✦</span> NEXORA
        </a>

        <p className="nex-dashboard-label">WORKSPACE</p>

        <nav className="nex-dashboard-menu" aria-label="Dashboard sections">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`nex-dashboard-menu-item ${activeMenu === item.name ? 'active' : ''}`}
              onClick={() => changeMenu(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="nex-dashboard-sidebar-bottom">
          <div className="nex-dashboard-profile">
            <div className="nex-dashboard-avatar">I</div>
            <div>
              <strong>{workspace.name}</strong>
              <small>Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="nex-dashboard-main">
        <header className="nex-dashboard-topbar">
          <div>
            <span className="nex-dashboard-greeting">YOUR WORKSPACE</span>
            <h1>Welcome back!</h1>
            <p>Manage your projects, team and daily work.</p>
          </div>

          <div className="nex-dashboard-top-actions">
            <div className="nex-dashboard-notification-wrap">
              <button
                type="button"
                className="nex-dashboard-icon-btn"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                ♧
                {unreadCount > 0 && (
                  <span className="nex-dashboard-notification-count">{unreadCount}</span>
                )}
              </button>

              {notificationsOpen && (
                <div className="nex-dashboard-notification-panel">
                  <div className="nex-dashboard-card-heading">
                    <strong>Notifications</strong>
                    <button type="button" onClick={markAllRead}>Mark all read</button>
                  </div>

                  {notifications.map((item) => (
                    <button
                      type="button"
                      className={`nex-dashboard-notification-item ${item.read ? 'read' : ''}`}
                      key={item.id}
                      onClick={() => markNotificationRead(item.id)}
                    >
                      <strong>{item.title}</strong>
                      <small>{item.detail}</small>
                    </button>
                  ))}

                  {!notifications.length && <p>No notifications.</p>}
                </div>
              )}
            </div>

            <div className="nex-dashboard-avatar">I</div>
          </div>
        </header>

        <section className="nex-dashboard-section">
          <div className="nex-dashboard-section-heading">
            <div>
              <h2>{activeMenu}</h2>
              <p>
                {activeMenu === 'Overview'
                  ? 'Your workspace at a glance.'
                  : `Manage your ${activeMenu.toLowerCase()} workspace.`}
              </p>
            </div>

            {activeMenu === 'Overview' && (
              <select
                className="nex-dashboard-date"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                aria-label="Overview date range"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            )}
          </div>

          {loadingData ? (
            <div className="nex-dashboard-card">
              <p>Loading your workspace data...</p>
            </div>
          ) : (
            renderActiveSection()
          )}
        </section>

        <footer className="nex-dashboard-footer">
          © 2026 NEXORA. All rights reserved.
          <span>Workspace dashboard</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
