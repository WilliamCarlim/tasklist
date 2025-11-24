// ============================================
// GERENCIADOR DE TAREFAS
// Aplicação completa de lista de tarefas com Supabase (banco de dados)
// Fallback automático para localStorage se Supabase não estiver configurado
// ============================================

// ============================================
// VARIÁVEIS GLOBAIS E ELEMENTOS DOM
// ============================================

// Referências aos elementos HTML
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksListActive = document.getElementById('tasksListActive');
const tasksListCompleted = document.getElementById('tasksListCompleted');
const activeTasksCount = document.getElementById('activeTasksCount');
const totalTasksCount = document.getElementById('totalTasksCount');
const upcomingTasksCount = document.getElementById('upcomingTasksCount');
const emptyStateActive = document.getElementById('emptyStateActive');
const emptyStateCompleted = document.getElementById('emptyStateCompleted');
const taskDate = document.getElementById('taskDate');
const taskTime = document.getElementById('taskTime');
const scheduleEnabled = document.getElementById('scheduleEnabled');
const scheduleFields = document.getElementById('scheduleFields');
const tabActive = document.getElementById('tabActive');
const tabCompleted = document.getElementById('tabCompleted');
const tabActiveBadge = document.getElementById('tabActiveBadge');
const tabCompletedBadge = document.getElementById('tabCompletedBadge');
const tabContentActive = document.getElementById('tabContentActive');
const tabContentCompleted = document.getElementById('tabContentCompleted');
const themeToggle = document.getElementById('themeToggle');

// Aba atual ativa
let currentTab = 'active';

// Chave para tema no localStorage
const THEME_STORAGE_KEY = 'tasklist_theme';

// Chave para armazenamento no localStorage (fallback)
const STORAGE_KEY = 'tasklist_tasks';

// Array que armazena todas as tarefas
let tasks = [];

// Cliente Supabase (será inicializado se configurado)
let supabaseClient = null;
let useSupabase = false;

// ============================================
// INICIALIZAÇÃO DO SUPABASE
// ============================================

/**
 * Inicializa a conexão com o Supabase
 */
function initSupabase() {
    try {
        // Verifica se o Supabase está disponível e configurado
        if (typeof SUPABASE_CONFIG !== 'undefined' && 
            SUPABASE_CONFIG.url && 
            SUPABASE_CONFIG.url !== 'SUA_URL_DO_SUPABASE_AQUI' &&
            SUPABASE_CONFIG.anonKey && 
            SUPABASE_CONFIG.anonKey !== 'SUA_CHAVE_ANON_AQUI') {
            
            // Verifica se a biblioteca do Supabase está disponível
            if (typeof supabase !== 'undefined' && supabase.createClient) {
                supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
                useSupabase = true;
                console.log('✅ Supabase conectado com sucesso!');
                return true;
            } else {
                console.warn('⚠️ Biblioteca do Supabase não carregada. Usando localStorage.');
                console.warn('⚠️ Certifique-se de que o script do Supabase está carregado antes do config.js');
            }
        } else {
            console.warn('⚠️ Supabase não configurado. Usando localStorage.');
        }
    } catch (error) {
        console.error('❌ Erro ao inicializar Supabase:', error);
        console.warn('⚠️ Continuando com localStorage...');
    }
    return false;
}

// ============================================
// FUNÇÕES DE PERSISTÊNCIA (Supabase + localStorage fallback)
// ============================================

/**
 * Salva as tarefas no banco de dados (Supabase) ou localStorage
 */
async function saveTasks() {
    if (useSupabase && supabaseClient) {
        try {
            // Para cada tarefa, faz upsert (insert ou update)
            for (const task of tasks) {
                const { error } = await supabaseClient
                    .from('tasks')
                    .upsert({
                        id: task.id,
                        text: task.text,
                        completed: task.completed,
                        created_at: task.createdAt,
                        due_date: task.dueDate,
                        due_time: task.dueTime
                    }, {
                        onConflict: 'id'
                    });
                
                if (error) throw error;
            }
            
            // Remove tarefas que não estão mais no array local
            const localIds = tasks.map(t => t.id);
            const { data: dbTasks, error: fetchError } = await supabaseClient
                .from('tasks')
                .select('id');
            
            if (fetchError) throw fetchError;
            
            const dbIds = dbTasks.map(t => t.id);
            const idsToDelete = dbIds.filter(id => !localIds.includes(id));
            
            if (idsToDelete.length > 0) {
                const { error: deleteError } = await supabaseClient
                    .from('tasks')
                    .delete()
                    .in('id', idsToDelete);
                
                if (deleteError) throw deleteError;
            }
            
            console.log('✅ Tarefas salvas no Supabase');
        } catch (error) {
            console.error('❌ Erro ao salvar no Supabase:', error);
            // Fallback para localStorage
            saveTasksLocalStorage();
        }
    } else {
        saveTasksLocalStorage();
    }
}

/**
 * Salva as tarefas no localStorage (fallback)
 */
function saveTasksLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Erro ao salvar tarefas no localStorage:', error);
        alert('Erro ao salvar tarefas. Verifique se o localStorage está disponível.');
    }
}

/**
 * Carrega as tarefas do banco de dados (Supabase) ou localStorage
 */
async function loadTasks() {
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('tasks')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            if (data && data.length > 0) {
                tasks = data.map(task => ({
                    id: task.id,
                    text: task.text,
                    completed: task.completed,
                    createdAt: task.created_at,
                    dueDate: task.due_date,
                    dueTime: task.due_time
                }));
                console.log('✅ Tarefas carregadas do Supabase:', tasks.length);
            } else {
                tasks = [];
            }
        } catch (error) {
            console.error('❌ Erro ao carregar do Supabase:', error);
            // Fallback para localStorage
            loadTasksLocalStorage();
        }
    } else {
        loadTasksLocalStorage();
    }
}

/**
 * Carrega as tarefas do localStorage (fallback)
 */
function loadTasksLocalStorage() {
    try {
        const storedTasks = localStorage.getItem(STORAGE_KEY);
        if (storedTasks) {
            tasks = JSON.parse(storedTasks);
            // Migração: garante que tarefas antigas tenham a nova estrutura
            tasks = tasks.map(task => {
                if (!task.hasOwnProperty('dueDate')) {
                    task.dueDate = null;
                    task.dueTime = null;
                }
                return task;
            });
        } else {
            tasks = [];
        }
    } catch (error) {
        console.error('Erro ao carregar tarefas do localStorage:', error);
        tasks = [];
    }
}

// ============================================
// FUNÇÕES DE RENDERIZAÇÃO
// ============================================

/**
 * Ordena as tarefas por data/hora (mais próxima no topo)
 * @param {Array} taskList - Lista de tarefas para ordenar
 * @returns {Array} Lista ordenada
 */
function sortTasks(taskList = tasks) {
    return [...taskList].sort((a, b) => {
        // Se ambas estão concluídas ou ambas não estão, ordena por data
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1; // Tarefas sem data vão para o final
        if (!b.dueDate) return -1;
        
        // Compara data e hora
        const dateA = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
        const dateB = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
        
        return dateA - dateB;
    });
}

/**
 * Renderiza todas as tarefas nas listas separadas por aba
 */
function renderTasks() {
    // Separa tarefas ativas e concluídas
    const activeTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);
    
    // Ordena cada lista
    const sortedActiveTasks = sortTasks(activeTasks);
    const sortedCompletedTasks = sortTasks(completedTasks);
    
    // Limpa as listas
    tasksListActive.innerHTML = '';
    tasksListCompleted.innerHTML = '';
    
    // Renderiza tarefas ativas
    if (sortedActiveTasks.length === 0) {
        emptyStateActive.classList.add('show');
        tasksListActive.style.display = 'none';
    } else {
        emptyStateActive.classList.remove('show');
        tasksListActive.style.display = 'block';
        
        sortedActiveTasks.forEach((task) => {
            const realIndex = tasks.findIndex(t => t.id === task.id);
            const taskItem = createTaskElement(task, realIndex);
            tasksListActive.appendChild(taskItem);
        });
    }
    
    // Renderiza tarefas concluídas
    if (sortedCompletedTasks.length === 0) {
        emptyStateCompleted.classList.add('show');
        tasksListCompleted.style.display = 'none';
    } else {
        emptyStateCompleted.classList.remove('show');
        tasksListCompleted.style.display = 'block';
        
        sortedCompletedTasks.forEach((task) => {
            const realIndex = tasks.findIndex(t => t.id === task.id);
            const taskItem = createTaskElement(task, realIndex);
            tasksListCompleted.appendChild(taskItem);
        });
    }
    
    // Atualiza os contadores e badges das abas
    updateCounters();
    updateTabBadges();
}

/**
 * Verifica o status de urgência de uma tarefa
 * @param {Object} task - Objeto da tarefa
 * @returns {string} 'urgent', 'upcoming' ou null
 */
function getTaskUrgency(task) {
    if (!task.dueDate || task.completed) return null;
    
    const now = new Date();
    const dueDate = new Date(`${task.dueDate}T${task.dueTime || '23:59'}`);
    const diffMs = dueDate - now;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    if (diffMs < 0) return 'urgent'; // Já passou
    if (diffHours <= 2) return 'urgent'; // Menos de 2 horas
    if (diffHours <= 24) return 'upcoming'; // Menos de 24 horas
    
    return null;
}

/**
 * Formata data para exibição
 * @param {string} dateStr - Data no formato YYYY-MM-DD
 * @returns {string} Data formatada
 */
function formatDate(dateStr) {
    if (!dateStr) return '';
    
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.getTime() === today.getTime()) {
        return 'Hoje';
    } else if (date.getTime() === tomorrow.getTime()) {
        return 'Amanhã';
    } else {
        return date.toLocaleDateString('pt-BR', { 
            day: '2-digit', 
            month: '2-digit',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    }
}

/**
 * Cria um elemento HTML para uma tarefa
 * @param {Object} task - Objeto da tarefa
 * @param {number} index - Índice da tarefa no array
 * @returns {HTMLElement} Elemento <li> da tarefa
 */
function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.index = index;
    li.dataset.taskId = task.id;
    
    // Adiciona classe 'completed' se a tarefa estiver concluída
    if (task.completed) {
        li.classList.add('completed');
    }
    
    // Adiciona classes de urgência
    const urgency = getTaskUrgency(task);
    if (urgency) {
        li.classList.add(urgency);
    }
    
    // Checkbox para marcar como concluída
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
        // Encontra o índice atual (pode ter mudado após ordenação)
        const currentIndex = tasks.findIndex(t => t.id === task.id);
        if (currentIndex !== -1) {
            toggleTask(currentIndex);
        }
    });
    
    // Container principal do conteúdo
    const mainContent = document.createElement('div');
    mainContent.className = 'task-main-content';
    
    // Texto da tarefa
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;
    mainContent.appendChild(taskText);
    
    // Informações de data/hora
    if (task.dueDate) {
        const taskMeta = document.createElement('div');
        taskMeta.className = 'task-meta';
        
        const dateSpan = document.createElement('span');
        dateSpan.className = 'task-date';
        dateSpan.innerHTML = `📅 ${formatDate(task.dueDate)}`;
        
        taskMeta.appendChild(dateSpan);
        
        if (task.dueTime) {
            const timeSpan = document.createElement('span');
            timeSpan.className = 'task-time';
            timeSpan.innerHTML = `🕐 ${task.dueTime}`;
            taskMeta.appendChild(timeSpan);
        }
        
        mainContent.appendChild(taskMeta);
    }
    
    // Badge de status (se urgente ou próxima)
    if (urgency && !task.completed) {
        const badge = document.createElement('span');
        badge.className = `task-badge ${urgency}`;
        badge.textContent = urgency === 'urgent' ? '⚠️ Urgente' : '⏰ Em breve';
        mainContent.appendChild(badge);
    }
    
    // Container de botões de ação
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'task-actions';
    
    // Botão de editar (apenas se não estiver concluída)
    if (!task.completed) {
        const editBtn = document.createElement('button');
        editBtn.className = 'btn-edit';
        editBtn.innerHTML = '✏️';
        editBtn.setAttribute('aria-label', 'Editar tarefa');
        editBtn.title = 'Editar tarefa';
        editBtn.addEventListener('click', () => {
            const currentIndex = tasks.findIndex(t => t.id === task.id);
            if (currentIndex !== -1) {
                enterEditMode(li, currentIndex);
            }
        });
        actionsContainer.appendChild(editBtn);
    }
    
    // Botão de remover
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-remove';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', 'Remover tarefa');
    removeBtn.addEventListener('click', () => {
        // Encontra o índice atual (pode ter mudado após ordenação)
        const currentIndex = tasks.findIndex(t => t.id === task.id);
        if (currentIndex !== -1) {
            removeTask(currentIndex);
        }
    });
    
    actionsContainer.appendChild(removeBtn);
    
    // Monta a estrutura do elemento
    li.appendChild(checkbox);
    li.appendChild(mainContent);
    li.appendChild(actionsContainer);
    
    return li;
}

/**
 * Atualiza os contadores de tarefas
 */
function updateCounters() {
    const total = tasks.length;
    const active = tasks.filter(task => !task.completed).length;
    
    // Conta tarefas próximas de vencer (não concluídas, com data, e dentro de 24h)
    const now = new Date();
    const upcoming = tasks.filter(task => {
        if (task.completed || !task.dueDate) return false;
        const dueDate = new Date(`${task.dueDate}T${task.dueTime || '23:59'}`);
        const diffHours = (dueDate - now) / (1000 * 60 * 60);
        return diffHours > 0 && diffHours <= 24;
    }).length;
    
    // Adiciona animação ao atualizar
    activeTasksCount.textContent = active;
    totalTasksCount.textContent = total;
    upcomingTasksCount.textContent = upcoming;
    
    // Animação de pulso nos contadores
    activeTasksCount.classList.add('updating');
    totalTasksCount.classList.add('updating');
    upcomingTasksCount.classList.add('updating');
    
    setTimeout(() => {
        activeTasksCount.classList.remove('updating');
        totalTasksCount.classList.remove('updating');
        upcomingTasksCount.classList.remove('updating');
    }, 300);
}

/**
 * Atualiza os badges das abas com contadores
 */
function updateTabBadges() {
    const active = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;
    
    tabActiveBadge.textContent = active;
    tabCompletedBadge.textContent = completed;
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Calcula o próximo dia útil (pula sábados e domingos)
 * @param {Date} startDate - Data de início
 * @returns {string} Data no formato YYYY-MM-DD
 */
function getNextBusinessDay(startDate) {
    const date = new Date(startDate);
    date.setHours(0, 0, 0, 0); // Normaliza para meia-noite para evitar problemas de timezone
    const currentDay = date.getDay(); // 0 = domingo, 6 = sábado
    const currentHour = startDate.getHours();
    
    // Se já passou das 16h
    if (currentHour >= 16) {
        // Se o dia atual já é fim de semana (sábado ou domingo)
        if (currentDay === 0 || currentDay === 6) {
            // Já está em fim de semana, pula direto para o próximo dia útil
            // Se é sábado, próxima segunda
            // Se é domingo, próxima segunda
            // Calcula quantos dias até a próxima segunda
            if (currentDay === 6) {
                // Sábado: próxima segunda é em 2 dias
                date.setDate(date.getDate() + 2);
            } else if (currentDay === 0) {
                // Domingo: próxima segunda é em 1 dia
                date.setDate(date.getDate() + 1);
            }
        } else {
            // É dia útil (segunda a sexta), avança para o próximo dia
            date.setDate(date.getDate() + 1);
        }
    }
    
    // Enquanto for sábado (6) ou domingo (0), avança para o próximo dia
    // Isso garante que sempre chegue em um dia útil
    while (date.getDay() === 0 || date.getDay() === 6) {
        date.setDate(date.getDate() + 1);
    }
    
    return date.toISOString().split('T')[0];
}

// ============================================
// FUNÇÕES DE MANIPULAÇÃO DE TAREFAS
// ============================================

/**
 * Adiciona uma nova tarefa
 */
async function addTask() {
    // Remove espaços em branco no início e fim
    const text = taskInput.value.trim();
    
    // Validação: impede tarefas vazias
    if (!text) {
        // Feedback visual: adiciona uma animação de shake no input
        taskInput.style.animation = 'shake 0.3s ease';
        taskInput.focus();
        
        // Remove a animação após terminar
        setTimeout(() => {
            taskInput.style.animation = '';
        }, 300);
        
        return;
    }
    
    // Obtém valores de data e hora
    // Se o checkbox estiver marcado, usa os valores dos campos
    // Se não estiver marcado, aplica agendamento automático
    let dueDate = null;
    let dueTime = null;
    
    if (scheduleEnabled.checked) {
        // Se o checkbox está marcado, usa os valores dos campos
        dueDate = taskDate.value || null;
        dueTime = taskTime.value || null;
    }
    
    // Se não foi definida data nem hora (checkbox desmarcado ou campos vazios),
    // calcula padrão baseado na hora atual
    if (!dueDate && !dueTime) {
        const now = new Date();
        const currentHour = now.getHours();
        
        // Se for após 16h (16:00), usa próximo dia útil às 08h
        if (currentHour >= 16) {
            dueDate = getNextBusinessDay(now);
            dueTime = '08:00';
        } else {
            // Se for antes das 16h, usa data atual e 17h
            dueDate = now.toISOString().split('T')[0];
            dueTime = '17:00';
        }
    }
    // Se tem hora mas não tem data, usa data atual
    else if (dueTime && !dueDate) {
        const today = new Date();
        dueDate = today.toISOString().split('T')[0];
    }
    // Se tem data mas não tem hora, usa 17h como padrão
    else if (dueDate && !dueTime) {
        dueTime = '17:00';
    }
    
    // Cria o objeto da nova tarefa
    const newTask = {
        id: Date.now(), // ID único baseado em timestamp
        text: text,
        completed: false,
        createdAt: new Date().toISOString(),
        dueDate: dueDate,
        dueTime: dueTime
    };
    
    // Adiciona a tarefa ao array
    tasks.push(newTask);
    
    // Salva no banco de dados
    await saveTasks();
    
    // Limpa os campos
    taskInput.value = '';
    scheduleEnabled.checked = false;
    scheduleFields.style.display = 'none';
    taskDate.value = '';
    taskTime.value = '';
    taskInput.focus();
    
    // Re-renderiza a lista
    renderTasks();
}

/**
 * Alterna entre as abas
 * @param {string} tab - 'active' ou 'completed'
 */
function switchTab(tab) {
    currentTab = tab;
    
    // Atualiza botões das abas
    if (tab === 'active') {
        tabActive.classList.add('active');
        tabCompleted.classList.remove('active');
        tabContentActive.classList.add('active');
        tabContentCompleted.classList.remove('active');
    } else {
        tabActive.classList.remove('active');
        tabCompleted.classList.add('active');
        tabContentActive.classList.remove('active');
        tabContentCompleted.classList.add('active');
    }
}

/**
 * Alterna o estado de conclusão de uma tarefa
 * @param {number} index - Índice da tarefa no array
 */
async function toggleTask(index) {
    if (index >= 0 && index < tasks.length) {
        const wasCompleted = tasks[index].completed;
        
        // Inverte o estado de conclusão
        tasks[index].completed = !tasks[index].completed;
        
        // Salva no banco de dados
        await saveTasks();
        
        // Re-renderiza para atualizar a visualização
        renderTasks();
        
        // Se marcou como concluída e está na aba ativa, muda para aba concluída
        if (!wasCompleted && tasks[index].completed && currentTab === 'active') {
            // Pequeno delay para melhor UX
            setTimeout(() => {
                switchTab('completed');
            }, 300);
        }
        // Se desmarcou e está na aba concluída, muda para aba ativa
        else if (wasCompleted && !tasks[index].completed && currentTab === 'completed') {
            setTimeout(() => {
                switchTab('active');
            }, 300);
        }
        
    }
}

/**
 * Entra no modo de edição de uma tarefa
 * @param {HTMLElement} taskElement - Elemento da tarefa
 * @param {number} index - Índice da tarefa no array
 */
function enterEditMode(taskElement, index) {
    const task = tasks[index];
    if (!task) return;
    
    // Não permite editar tarefas concluídas
    if (task.completed) {
        return;
    }
    
    // Marca como em edição
    taskElement.classList.add('editing');
    
    const mainContent = taskElement.querySelector('.task-main-content');
    const originalContent = mainContent.innerHTML;
    
    // Cria formulário de edição
    const editForm = document.createElement('div');
    editForm.className = 'task-edit-form';
    
    // Input de texto
    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.className = 'edit-text-input';
    textInput.value = task.text;
    textInput.maxLength = 200;
    
    // Container de data e hora
    const dateTimeContainer = document.createElement('div');
    dateTimeContainer.className = 'edit-datetime-container';
    
    // Input de data
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.className = 'edit-date-input';
    dateInput.value = task.dueDate || '';
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    
    // Input de hora
    const timeInput = document.createElement('input');
    timeInput.type = 'time';
    timeInput.className = 'edit-time-input';
    timeInput.value = task.dueTime || '';
    
    dateTimeContainer.appendChild(dateInput);
    dateTimeContainer.appendChild(timeInput);
    
    // Botões de ação
    const editActions = document.createElement('div');
    editActions.className = 'edit-actions';
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn-save';
    saveBtn.textContent = '✓ Salvar';
    saveBtn.addEventListener('click', () => {
        saveTaskEdit(index, textInput.value.trim(), dateInput.value, timeInput.value);
        exitEditMode(taskElement, originalContent);
    });
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn-cancel';
    cancelBtn.textContent = '✕ Cancelar';
    cancelBtn.addEventListener('click', () => {
        exitEditMode(taskElement, originalContent);
    });
    
    editActions.appendChild(saveBtn);
    editActions.appendChild(cancelBtn);
    
    editForm.appendChild(textInput);
    editForm.appendChild(dateTimeContainer);
    editForm.appendChild(editActions);
    
    // Substitui o conteúdo
    mainContent.innerHTML = '';
    mainContent.appendChild(editForm);
    
    // Foca no input de texto
    setTimeout(() => {
        textInput.focus();
        textInput.select();
    }, 100);
    
    // Salva ao pressionar Enter
    textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            saveBtn.click();
        }
    });
    
    // Cancela ao pressionar Escape
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape' && taskElement.classList.contains('editing')) {
            cancelBtn.click();
            document.removeEventListener('keydown', escapeHandler);
        }
    });
}

/**
 * Sai do modo de edição e re-renderiza a tarefa
 * @param {HTMLElement} taskElement - Elemento da tarefa
 * @param {string} originalContent - Conteúdo original para restaurar (não usado, re-renderiza)
 */
function exitEditMode(taskElement, originalContent) {
    taskElement.classList.remove('editing');
    // Re-renderiza todas as tarefas para garantir que está atualizado
    renderTasks();
}

/**
 * Salva as alterações de uma tarefa
 * @param {number} index - Índice da tarefa no array
 * @param {string} newText - Novo texto da tarefa
 * @param {string} newDate - Nova data
 * @param {string} newTime - Nova hora
 */
async function saveTaskEdit(index, newText, newDate, newTime) {
    if (index < 0 || index >= tasks.length) return;
    
    // Validação: texto não pode estar vazio
    if (!newText) {
        alert('O texto da tarefa não pode estar vazio.');
        return;
    }
    
    // Validação: se tem hora, deve ter data
    if (newTime && !newDate) {
        alert('Por favor, selecione uma data se você escolher um horário.');
        return;
    }
    
    // Atualiza a tarefa
    tasks[index].text = newText;
    tasks[index].dueDate = newDate || null;
    tasks[index].dueTime = newTime || null;
    
    // Salva no banco de dados
    await saveTasks();
    
    // Re-renderiza para atualizar a visualização
    renderTasks();
}

/**
 * Remove uma tarefa da lista
 * @param {number} index - Índice da tarefa no array
 */
async function removeTask(index) {
    if (index >= 0 && index < tasks.length) {
        const task = tasks[index];
        
        // Encontra o elemento DOM correspondente
        const taskItem = document.querySelector(`.task-item[data-task-id="${task.id}"]`);
        
        if (taskItem) {
            // Adiciona classe para animação de saída
            taskItem.classList.add('removing');
            
            // Remove do array após a animação
            setTimeout(async () => {
                tasks.splice(index, 1);
                await saveTasks();
                renderTasks();
            }, 300);
        } else {
            // Fallback: remove imediatamente se não encontrar o elemento
            tasks.splice(index, 1);
            await saveTasks();
            renderTasks();
        }
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

/**
 * Adiciona uma tarefa ao pressionar Enter no input
 */
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

/**
 * Adiciona uma tarefa ao clicar no botão
 */
addTaskBtn.addEventListener('click', addTask);

/**
 * Mostra/oculta campos de agendamento
 */
scheduleEnabled.addEventListener('change', (e) => {
    if (e.target.checked) {
        scheduleFields.style.display = 'block';
        // Define data mínima como hoje
        const today = new Date().toISOString().split('T')[0];
        taskDate.min = today;
    } else {
        scheduleFields.style.display = 'none';
        // Limpa os campos quando desmarca
        taskDate.value = '';
        taskTime.value = '';
    }
});

/**
 * Define data mínima como hoje quando o campo de data recebe foco
 */
taskDate.addEventListener('focus', () => {
    if (!taskDate.value) {
        const today = new Date().toISOString().split('T')[0];
        taskDate.min = today;
    }
});

/**
 * Event listeners para alternar abas
 */
tabActive.addEventListener('click', () => switchTab('active'));
tabCompleted.addEventListener('click', () => switchTab('completed'));

// ============================================
// SISTEMA DE TEMA (DARK/LIGHT MODE)
// ============================================

/**
 * Carrega o tema salvo ou detecta preferência do sistema
 */
function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
        // Usa preferência do sistema se não houver tema salvo
        const theme = prefersDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
    
    updateThemeIcon();
}

/**
 * Alterna entre dark e light mode
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    updateThemeIcon();
}

/**
 * Atualiza o ícone do botão de tema
 */
function updateThemeIcon() {
    if (!themeToggle) return;
    
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    
    if (themeIcon) {
        if (currentTheme === 'dark') {
            themeIcon.textContent = '☀️';
            themeToggle.setAttribute('aria-label', 'Alternar para modo claro');
        } else {
            themeIcon.textContent = '🌙';
            themeToggle.setAttribute('aria-label', 'Alternar para modo escuro');
        }
    }
}

/**
 * Event listener para o botão de tema
 */
if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}

// ============================================
// INICIALIZAÇÃO
// ============================================

/**
 * Inicializa a aplicação
 */
async function init() {
    // Carrega o tema primeiro
    loadTheme();
    
    // Inicializa o Supabase
    initSupabase();
    
    // Carrega tarefas do banco de dados ou localStorage
    await loadTasks();
    
    // Inicializa a aba ativa
    switchTab('active');
    
    // Renderiza as tarefas na tela
    renderTasks();
    
    // Define data mínima como hoje
    const today = new Date().toISOString().split('T')[0];
    taskDate.min = today;
    
    // Foca no campo de input para melhor UX
    taskInput.focus();
}

// Executa a inicialização quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadTheme();
        init();
    });
} else {
    loadTheme();
    init();
}

// ============================================
// ANIMAÇÃO DE SHAKE (adicionada dinamicamente)
// ============================================

// Adiciona a animação de shake ao CSS se não existir
if (!document.getElementById('shake-animation')) {
    const style = document.createElement('style');
    style.id = 'shake-animation';
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
    `;
    document.head.appendChild(style);
}

