import React, { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardList, Plus, Trash2, ListTodo, CircleCheck, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'taskflow-tasks';

function readTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  const visibleTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed);
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }, [tasks, filter]);

  function addTask(event) {
    event.preventDefault();
    const title = text.trim();
    if (!title) return;

    setTasks((current) => [
      { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now() },
      ...current,
    ]);
    setText('');
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed));
  }

  return (
    <main className="page-shell">
      <div className="app-container">
        <header className="topbar">
          <a className="brand" href="#" aria-label="TaskFlow — главная">
            <span className="brand-mark"><Check size={19} strokeWidth={3} /></span>
            <span>taskflow</span>
          </a>
          <span className="topbar-note"><span className="status-dot" /> Ваш план на день</span>
        </header>

        <section className="hero">
          <div className="eyebrow"><Sparkles size={14} /> ПРОСТРАНСТВО ДЛЯ ВАШИХ ИДЕЙ</div>
          <h1>Меньше хаоса.<br /><span>Больше сделанного.</span></h1>
          <p className="hero-copy">Записывайте задачи, отмечайте выполненное и двигайтесь к своим целям — шаг за шагом.</p>
        </section>

        <section className="dashboard" aria-label="Список задач">
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon purple"><ListTodo size={19} /></div>
              <div><strong>{tasks.length}</strong><span>Всего задач</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><ClipboardList size={19} /></div>
              <div><strong>{activeCount}</strong><span>Осталось</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><CircleCheck size={19} /></div>
              <div><strong>{completedCount}</strong><span>Выполнено</span></div>
            </div>
          </div>

          <div className="task-panel">
            <div className="panel-heading">
              <div>
                <h2>Мои задачи</h2>
                <p>{activeCount === 0 && tasks.length > 0 ? 'Отличная работа! Всё выполнено.' : 'Всё важное — в одном месте.'}</p>
              </div>
              <span className="task-count">{tasks.length} {tasks.length === 1 ? 'задача' : 'задач'}</span>
            </div>

            <form className="add-form" onSubmit={addTask}>
              <Plus size={20} className="input-plus" />
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Например, подготовить проект..."
                aria-label="Новая задача"
                maxLength={120}
              />
              <button className="add-button" type="submit" disabled={!text.trim()}>
                <Plus size={17} /> Добавить
              </button>
            </form>

            <div className="list-toolbar">
              <div className="filters" role="tablist" aria-label="Фильтр задач">
                {[
                  ['all', 'Все'],
                  ['active', 'Активные'],
                  ['completed', 'Выполненные'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={filter === value}
                    className={`filter-button ${filter === value ? 'selected' : ''}`}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {completedCount > 0 && (
                <button className="clear-button" type="button" onClick={clearCompleted}>
                  Очистить выполненные
                </button>
              )}
            </div>

            <div className="task-list">
              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><ClipboardList size={25} /></div>
                  <strong>{tasks.length === 0 ? 'Пока здесь пусто' : 'Задач не найдено'}</strong>
                  <p>{tasks.length === 0 ? 'Добавьте первую задачу — и начните свой продуктивный день.' : 'Попробуйте выбрать другой фильтр.'}</p>
                </div>
              ) : (
                visibleTasks.map((task) => (
                  <article className={`task-item ${task.completed ? 'is-completed' : ''}`} key={task.id}>
                    <button
                      className={`check-button ${task.completed ? 'checked' : ''}`}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={task.completed ? 'Отметить как активную' : 'Отметить как выполненную'}
                      aria-pressed={task.completed}
                    >
                      {task.completed && <Check size={15} strokeWidth={3} />}
                    </button>
                    <span className="task-title">{task.title}</span>
                    <span className="task-tag">{task.completed ? 'Готово' : 'В процессе'}</span>
                    <button className="delete-button" type="button" onClick={() => deleteTask(task.id)} aria-label={`Удалить задачу: ${task.title}`}>
                      <Trash2 size={17} />
                    </button>
                  </article>
                ))
              )}
            </div>
            <footer className="panel-footer">
              <span>Данные сохраняются автоматически</span>
              <span className="saved-indicator"><span /> Сохранено</span>
            </footer>
          </div>
        </section>

        <footer className="page-footer">Сделайте сегодня немного больше, чем вчера. <span>✦</span></footer>
      </div>
    </main>
  );
}